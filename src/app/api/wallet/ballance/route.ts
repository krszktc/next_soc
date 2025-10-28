import { getUserFromRequest } from '@/lib/authService';
import { UserRepo } from '@/lib/repository';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const user = getUserFromRequest(req);
  const balance = await UserRepo.getBalance(user.id);

  return NextResponse.json({ username: user.name, balance });
}
