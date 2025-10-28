'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { GameCard } from '@/components/GameCard';
import { Game, User } from '@/models/dto';
import { getRequestInit } from '@/lib/common';


export default function BrowsePage() {
  const [user, setUser] = useState<User | null>(null);
  const [games, setGames] = useState<Game[]>([]);
  const router = useRouter();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (!userData || !token) {
      router.replace('/login');
      return;
    }
    setUser(JSON.parse(userData));

    const requestInit = getRequestInit('GET', token)
    fetch('/api/games', requestInit)
      .then(rsp => rsp.json())
      .then(rsp => {
        if (rsp.error) {
          console.error(rsp.error);
        } else {
          setGames(rsp)
        }
      })
      .catch(err => console.error(err))
  }, [router]);

  if (!user) return null;

  return (
    <div className="p-8">
      <h1 className="text-3xl mb-16">Welcome <strong>{user.name}</strong></h1>
      <p className="font-bold mb-2">🎮 Choose Your Game</p>

      <div className="grid grid-cols-3 gap-8">
        {games.map((game) => (
          <GameCard key={game.id} {...game} />
        ))}
      </div>

      <div className="mt-10">
        <button
          onClick={() => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            router.push('/login');
          }}
          className="bg-gray-600 hover:bg-gray-700 text-white px-5 py-2.5 rounded-lg shadow-md transition cursor-pointer"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
