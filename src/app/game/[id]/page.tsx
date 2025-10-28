'use client';

import { getRequestInit } from '@/lib/common';
import { User } from '@/models/dto';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import io, { Socket } from 'socket.io-client';

let socket: Socket;

function getDeltaTime(roundTime: number) {
  const delta = new Date(roundTime).getTime() - new Date().getTime();
  return Math.floor(delta / 1000);
}

export default function GamePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [result, setResult] = useState<number | undefined>();
  const [balance, setBalance] = useState(0);
  const [roundTime, setRoundTime] = useState(0);
  const [betAmount, setBetAmount] = useState(0);

  useEffect(() => {
    const user = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (!user || !token) {
      router.push('/login');
      return;
    }

    const requestInit = getRequestInit('GET', token)
    fetch('/api/wallet/ballance', requestInit)
      .then(rsp => rsp.json())
      .then(rsp => {
        if (rsp.error) {
          console.error(rsp.error);
        } else {
          setBalance(rsp.balance)
        }
      })
      .catch(err => console.error(err))

    fetch('/api/game/round/time', requestInit)
      .then(rsp => rsp.json())
      .then(rsp => {
        if (rsp.error) {
          console.error(rsp.error);
        } else {
          setRoundTime(getDeltaTime(rsp.nextRound));
        }
      })
      .catch(err => console.error(err))

    setUser(JSON.parse(user));
  }, [router]);

  useEffect(() => {
    if (!user) return;

    socket = io("http://localhost:3001", {
      auth: {
        role: 'user',
        userId: user.id
      }
    });

    socket.on('bet:placed', ({ player, type, amount }) => {
      console.log(`Socket: Player ${player} bet ${amount} for ${type}`);
    });

    socket.on('game:result', ({ result }) => {
      console.log(`Socket: Round result: ${result}`);
      setResult(result);
    });

    socket.on('balance:update', ({ amount, message }) => {
      console.log(`Socket: Balance update: ${amount}`);
      alert(message);
      setBalance(balance => balance += amount);
    });

    socket.on('round:time', ({ roundTime }) => {
      setRoundTime(getDeltaTime(roundTime));
    });

    const timer = setInterval(() => {
      setRoundTime(roundTime => {
        if (roundTime > 0) {
          return roundTime - 1;
        }
        return roundTime;
      });
    }, 1000);

    return () => {
      clearInterval(timer);
      socket.disconnect();
    };

  }, [user]);

  const placeBet = (type: 'over' | 'under') => {
    if (canBet()) {
      fetch('/api/game/dice/bet', {
        ...getRequestInit('POST'),
        body: JSON.stringify({ type, amount: betAmount }),
      })
        .then(rsp => rsp.json())
        .then(rsp => {
          if (rsp.error) {
            console.error(rsp.err)
          } else {
            setBalance(balance => balance -= betAmount);
            console.log(rsp.message)
          }
        })
        .catch(err => console.error(err))
    }
  };

  const canBet = (): boolean => {
    return betAmount > 0 && betAmount <= balance;
  }

  if (!user) return null;

  return (
    <div className="p-6 font-sans">
      <h1 className="text-2xl font-bold mb-2">🎲 Dice Game</h1>
      <p>
        Balance: ${balance}
      </p>
      <p>
        Next roll in: <strong>{roundTime}s</strong>
      </p>

      <div className="mt-4">
        <button
          onClick={() => placeBet('over')}
          className="bg-green-500 text-white px-3 py-2 rounded disabled:opacity-50"
          disabled={!canBet()}
        >
          Bet OVER
        </button>
        <button
          onClick={() => placeBet('under')}
          className="ml-2 bg-red-500 text-white px-3 py-2 rounded disabled:opacity-50"
          disabled={!canBet()}
        >
          Bet UNDER
        </button>
      </div>
      <div className='mt-4'>
        <p>Bet amount</p>
        <input
          value={betAmount}
          onChange={(e) => setBetAmount(Number(e.target.value))}
          placeholder="Bet amount"
          className="border p-2 rounded"
        />
      </div>
      <div className="mt-6">
        <h3 className="font-semibold mb-2">Last Roll {result} 🎲</h3>
      </div>
      <button
        onClick={() => router.push('/browse')}
        className="bg-gray-500 text-white px-3 py-2 rounded mt-10"
      >
        Back
      </button>
    </div>
  );
}
