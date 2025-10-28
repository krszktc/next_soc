import { Bet, GAME_RECIPIENT, TransactionType } from '@/models/dao';
import { Winner } from '@/models/dto';
import { RoundRepo, TransactionRepo, UserRepo } from './repository';
import { emitBalanceUpdated, emitGameResult } from './socketService';


async function getWinners(result: number, roundId: number): Promise<Winner[]> {
  const allTx = await TransactionRepo.getForRound(roundId);
  const winningTx = allTx.filter(tx =>
    tx.details === Bet.OVER && result > 3 ||
    tx.details === Bet.UNDER && result <= 3
  )
  const winningTxSum = winningTx.reduce((a, b) => a + b.amount, 0);
  const allTxSum = allTx.reduce((a, b) => a + b.amount, 0);

  const winnerIds = winningTx.map(tx => tx.senderId as number);
  const users = await UserRepo.getManyByIds(winnerIds);

  return users.map(user => {
    const betAmount = winningTx.find(tx => tx.senderId === user.id)?.amount as number;
    const amount = Math.floor((betAmount / winningTxSum) * allTxSum);
    return {
      id: user.id,
      name: user.name,
      amount
    }
  });
}

async function distributeWinnings(result: number): Promise<void> {
  const round = await RoundRepo.getLastFinish();
  if (round?.id) {
    const timestamp = Date.now();
    const winners = await getWinners(result, round.id);
    const transactions = winners.map(winner => ({
      timestamp,
      type: "win" as TransactionType,
      from: GAME_RECIPIENT,
      to: winner.name,
      amount: winner.amount,
      senderId: round.id,
      recipientId: winner.id,
    }));
    TransactionRepo.createMany(transactions);

    winners.forEach(winner => {
      emitBalanceUpdated({
        userId: winner.id,
        amount: winner.amount,
        message: "Congratulations, you won the bet!"
      });
    });
  } else {
    console.error("Can't get finished round id!")
  }
}

export async function playTheRound() {
  const lastRunningRound = await RoundRepo.getLastRunning();
  if (lastRunningRound) {
    const result = Math.floor(Math.random() * 6) + 1;
    await RoundRepo.update(lastRunningRound.id, { score: result, isRunning: false });
    setTimeout(() => { distributeWinnings(result) }, 3000); // make sure we don't missed any transaction
    emitGameResult({ result });
  } else {
    console.log("No running rounds ...");
  }
}