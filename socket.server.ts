import { SocketEntry } from "@/models/dao";
import { JSONFilePreset } from "lowdb/node";
import { Server } from "socket.io";

const SERVER_PORT = 3001;
const DEFAULT_DB: { sockets: SocketEntry[] } = {
  sockets: []
}

interface BallanceUpdate {
  userId: number,
  message: string,
  amount: number
}

async function getDbConnection() {
  return await JSONFilePreset('socket.db.json', DEFAULT_DB);
}

async function setSocket(userId: number, socket: string) {
  const db = await getDbConnection();
  const userSocket = db.data.sockets.find(sck => sck.userId === userId);
  if (userSocket) {
    userSocket.socket = socket;
  } else {
    db.data.sockets.push({ userId, socket });
  }
  await db.write();
}

async function getSocket(userId: number) {
  const db = await getDbConnection();
  return db.data.sockets.find(soc => soc.userId === userId);
}

function onBetPlaced(payload: any) {
  console.log("Bet placed:", payload);
  io.emit("bet:placed", payload);
}

function onGameResult(payload: any) {
  console.log("Game result:", payload);
  io.emit("game:result", payload);
}

function onRoundTime(payload: any) {
  console.log("Round time:", payload);
  io.emit("round:time", payload);
}

function onBalanceUpdated(payload: any) {
  console.log("Balance updated:", payload);
  const { userId, ...data } = payload as BallanceUpdate;
  getSocket(userId).then(sck => {
    if (sck) {
      io.to(sck.socket).emit("balance:update", data);
    }
  });
}


const io = new Server(3001, {
  cors: {
    origin: "*",
  }
});

console.log(`Socket.IO server started and listening on port ${SERVER_PORT}`);

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);
  const { userId, role } = socket.handshake.auth;
  if (!userId && role !== 'server') {
    console.log(`Connection rejected by missing userId`);
    socket.emit('error', { message: "missing userId" });
    socket.disconnect();
  }
  if (userId) {
    setSocket(userId, socket.id);
  }
  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
  socket.on("server:bet_placed", (payload) => onBetPlaced(payload));
  socket.on("server:game_result", (payload) => onGameResult(payload));
  socket.on("server:round_time", (payload) => onRoundTime(payload));
  socket.on("server:balance_update", (payload) => onBalanceUpdated(payload));
});