type BetType = 'over' | 'under';

export interface LoginRequest {
  username: string;
}

export interface BetRequest {
  type: BetType;
  amount: number;
}

export interface GameResult {
  username: string;
  roll: number;
  won: boolean;
  payout: number;
  newBalance: number;
}

export interface User {
  id: number;
  nick: string;
  name: string;
}

export interface ValidationResult {
  error?: string;
  user?: User;
}

export interface Winner {
  id: number;
  name: string;
  amount: number;
}

export interface Game {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  isActive: boolean;
}
