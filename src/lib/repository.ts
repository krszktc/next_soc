import { FakeDbModel, Game, Round, Transaction, User } from "@/models/dao";
import { JSONFilePreset } from "lowdb/node";

const DEFAULT_DATA: FakeDbModel = {
  roundTimestamp: 0,
  transactions: [],
  rounds: [],
  users: [],
  games: [],
}

async function getDbConnection() {
  return await JSONFilePreset('game.db.json', DEFAULT_DATA);
}
export class UserRepo {
  static async getByUserName(userName: string): Promise<User | undefined> {
    const db = await getDbConnection();
    return db.data.users.find(user => user.name === userName);
  }

  static async getBalance(userId: number): Promise<number> {
    // SNAPSHOTS could be used but to make it simple let's stick to tx ony so far
    const db = await getDbConnection();
    return db.data.transactions
      .filter(tx =>
        tx.senderId === userId ||
        tx.recipientId === userId)
      .reduce((a, b) => {
        if (b.senderId) {
          return a - b.amount
        }
        return a + b.amount
      }, 0);
  }

  static async getManyByIds(ids: number[]): Promise<User[]> {
    const db = await getDbConnection();
    return db.data.users.filter(user => ids.includes(user.id));
  }

  static async update(userId: number, user: Partial<User>): Promise<void> {
    const db = await getDbConnection();
    await db.update(({ users }) => {
      const dbUser = users.find(usr => usr.id === userId);
      if (dbUser) {
        Object.assign(dbUser, user)
      }
    });
  }
}

export class RoundRepo {
  static async getRoundTimestamp(): Promise<number> {
    const db = await getDbConnection();
    return db.data.roundTimestamp;
  }

  static async setRoundTimestamp(timestamp: number): Promise<void> {
    const db = await getDbConnection();
    await db.update(data => data.roundTimestamp = timestamp)
  }

  static async getLastRunning(): Promise<Round | undefined> {
    const db = await getDbConnection();
    if (db.data.rounds.length) {
      return db.data.rounds.filter(round => round.isRunning).at(-1);
    }
    return undefined
  }

  static async getLastFinish(): Promise<Round | undefined> {
    const db = await getDbConnection();
    if (db.data.rounds.length) {
      return db.data.rounds.filter(round => !round.isRunning).at(-1);
    }
    return undefined
  }

  static async create(): Promise<number> {
    const db = await getDbConnection();
    const id = db.data.rounds.length + 1;
    await db.update(({ rounds }) => rounds.push({ id, score: 0, isRunning: true }));
    return id;
  }

  static async update(roundId: number, round: Partial<Round>): Promise<void> {
    const db = await getDbConnection();
    await db.update(({ rounds }) => {
      const dbRound = rounds.find(round => round.id === roundId);
      if (dbRound) {
        Object.assign(dbRound, round)
      }
    });
  }
}

export class TransactionRepo {
  static async createMany(transactions: Omit<Transaction, 'id'>[]): Promise<void> {
    const db = await getDbConnection();
    let id = db.data.transactions.length + 1;
    transactions.forEach(tx => {
      db.data.transactions.push({ id, ...tx });
      id += 1;
    })
    await db.write();
  }

  static async create(transaction: Omit<Transaction, 'id'>): Promise<number> {
    const db = await getDbConnection();
    let id = db.data.transactions.length + 1;
    await db.update(({ transactions }) => transactions.push({ id, ...transaction }))
    return id;
  }

  static async getAll(ids: number[]): Promise<Transaction[]> {
    const db = await getDbConnection();
    return db.data.transactions.filter(tx => ids.includes(tx.id))
  }

  static async getForRound(roundId: number): Promise<Transaction[]> {
    const db = await getDbConnection();
    return db.data.transactions.filter(tx => tx.recipientId === roundId);
  }
}

export class GameRepo {
  static async getAll(): Promise<Game[]> {
    const db = await getDbConnection();
    return db.data.games;
  }
}