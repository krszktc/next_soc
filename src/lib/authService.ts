import { User } from "@/models/dao";
import { UserRepo } from "./repository";
import { ValidationResult } from "@/models/dto";

const FAKE_SEED = 'fakeSeed';
const EXPIRE_TIME = 900_000; // 15 minutes

// FAKE JWT TOKEN GENERATION FUNCTION. NEVER DO THAT ON PROD!
export function getAuthToken(userName: string): string {
  const expireTimestamp = Date.now() + EXPIRE_TIME;
  return `${FAKE_SEED}_${userName}_${expireTimestamp}`;
}

// FAKE JWT TOKEN VALIDATION FUNCTION. NEVER DO THAT ON PROD!
export async function validateAuthToken(token: string): Promise<ValidationResult> {
  const [seed, user, tokenTimestamp] = token.split('_');
  if (seed !== FAKE_SEED) {
    return { error: 'invalid token' };
  }
  if (!user) {
    return { error: 'invalid user name' };
  }
  if (+tokenTimestamp < Date.now()) {
    return { error: 'token expired' };
  }
  const dbUser = await UserRepo.getByUserName(user);
  return { user: dbUser };
}

export function getUserFromRequest(req: Request): User {
  const userHeder = req.headers.get('x-user-data') as string;
  return JSON.parse(userHeder) as User;
}