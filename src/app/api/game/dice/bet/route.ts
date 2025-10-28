import { getUserFromRequest } from '@/lib/authService';
import { RoundRepo, TransactionRepo, UserRepo } from '@/lib/repository';
import { emitBetPlaced } from '@/lib/socketService';
import { GAME_RECIPIENT } from '@/models/dao';
import { BetRequest } from '@/models/dto';
import { NextResponse } from 'next/server';


export async function POST(req: Request) {
  const { type, amount }: BetRequest = await req.json();
  if (!type || !amount) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }

  const { id: userId, name, nick } = getUserFromRequest(req);
  console.log(`User ${name} bet ${amount}`);

  const balance = await UserRepo.getBalance(userId);
  if (balance < amount) {
    return NextResponse.json({ error: 'Insufficient balance' }, { status: 400 });
  }

  const betTime = Date.now();
  const nextRunTime = await RoundRepo.getRoundTimestamp();
  if (betTime < nextRunTime) {
    const lastRound = await RoundRepo.getLastRunning();
    const roundId = lastRound ? lastRound.id : await RoundRepo.create();
    await TransactionRepo.create({
      amount,
      type: 'bet',
      from: name,
      to: GAME_RECIPIENT,
      timestamp: betTime,
      senderId: userId,
      recipientId: roundId,
      details: type,
    });
    emitBetPlaced({ player: nick, type, amount });

    return NextResponse.json({ message: 'Bet accepted' });
  }

  return NextResponse.json(
    { error: 'Betting closed for this round' },
    { status: 400 }
  );
}



