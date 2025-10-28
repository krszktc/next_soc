import { GameRepo } from '@/lib/repository';
import { NextResponse } from 'next/server';

export async function GET() {
  const games = await GameRepo.getAll();
  return NextResponse.json(games);
}
