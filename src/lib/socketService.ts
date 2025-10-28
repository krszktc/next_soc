import { io } from 'socket.io-client';


const SOCKET_SERVER_URL = 'http://localhost:3001';

async function sendMessage(message: string, payload: any) {
  const socket = io(SOCKET_SERVER_URL, {
    transports: ['websocket', 'polling'],
    auth: {
      role: 'server'
    }
  });

  socket.on('connect', () => {
    console.log(`Connected to Socket server: ${socket.id}`);
    socket.emit(message, payload);
    socket.disconnect();
  });

  socket.on('connect_error', (err) => {
    console.error(`Connection Error: ${err.message}`);
  });

  socket.on('disconnect', () => {
    console.log('Disconnected from Socket server.');
  });
}

export async function emitBetPlaced(data: any) {
  await sendMessage('server:bet_placed', data);
}

export async function emitGameResult(data: any) {
  await sendMessage("server:game_result", data);
}

export async function emitRoundTime(data: any) {
  await sendMessage("server:round_time", data);
}

export async function emitBalanceUpdated(data: any) {
  await sendMessage("server:balance_update", data);
}

