import { playTheRound } from '@/lib/gameService';
import { RoundRepo } from '@/lib/repository';
import { emitRoundTime } from '@/lib/socketService';

const ROUND_TIME = 30000; // 30 seconds

async function scheduleNextRound() {
  const roundTime = Date.now() + ROUND_TIME;
  await RoundRepo.setRoundTimestamp(roundTime);
  emitRoundTime({ roundTime });
}

async function playCurrentRound() {
  const roundTimestamp = await RoundRepo.getRoundTimestamp();
  const dateTime = new Date(roundTimestamp).toISOString();
  console.log(`Running the round for ${dateTime}`);

  await scheduleNextRound();
  await playTheRound();
}

export async function runCronWorker() {
  console.log('Running cron worker ...');
  await scheduleNextRound();
  setInterval(playCurrentRound, ROUND_TIME);
}