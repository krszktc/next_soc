
export type TransactionType = 'bet' | 'win' | 'deposit' | 'withdraw';
export const GAME_RECIPIENT = 'GAME';

export enum Bet {
  OVER = 'over',
  UNDER = 'under',
}

export interface Transaction {
  id: number;
  type: TransactionType,
  amount: number;
  from: string;
  to: string;
  timestamp: number;
  senderId?: number;
  recipientId?: number;
  details?: string;
}

export interface Round {
  id: number;
  score: number;
  isRunning: boolean;
}

export interface User {
  id: number;
  nick: string;
  name: string;
}

export interface Game {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  isActive: boolean;
}

export interface FakeDbModel {
  roundTimestamp: number;
  users: User[];
  rounds: Round[],
  transactions: Transaction[];
  games: Game[];
}


export interface SocketEntry {
  userId: number;
  socket: string;
}