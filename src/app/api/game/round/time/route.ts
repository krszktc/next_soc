import { RoundRepo } from '@/lib/repository';
import { NextResponse } from 'next/server';

export async function GET() {
  const nextRound = await RoundRepo.getRoundTimestamp();
  return NextResponse.json({ nextRound });
}