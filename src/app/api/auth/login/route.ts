import { getAuthToken } from '@/lib/authService';
import { UserRepo } from '@/lib/repository';
import { LoginRequest } from '@/models/dto';
import { NextResponse } from 'next/server';


export async function POST(req: Request) {
  const { username }: LoginRequest = await req.json();
  if (!username) {
    console.error("Attempt to login as empty user");
    return NextResponse.json({ error: "Username required" }, { status: 400 });
  }

  const user = await UserRepo.getByUserName(username);
  if (!user) {
    console.error(`User ${username} doesn't exist`);
    return NextResponse.json({ error: "User doesn't exist" }, { status: 404 });
  }

  const token = getAuthToken(username);

  return NextResponse.json({ user, token });
}
