const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

const PORT = process.env.PORT || 3000;
const MAX_PLAYERS = 12;

let rooms = [];

app.get("/", (req, res) => {
  res.send("SYBLOCKS Online Server is running!");
});

io.on("connection", (socket) => {
  let joinedRoom = null;

  let room = rooms.find(r => r.players.length < MAX_PLAYERS);

  if (!room) {
    room = {
      id: "room-" + Date.now(),
      players: []
    };
    rooms.push(room);
  }

  room.players.push(socket.id);
  joinedRoom = room.id;
  socket.join(room.id);

  socket.emit("room-joined", {
    roomId: room.id,
    players: room.players.length
  });

  socket.to(room.id).emit("player-joined", {
    playerId: socket.id
  });

  socket.on("disconnect", () => {
    rooms = rooms.filter(r => {
      if (r.id === joinedRoom) {
        r.players = r.players.filter(id => id !== socket.id);
        return r.players.length > 0;
      }
      return true;
    });

    if (joinedRoom) {
      socket.to(joinedRoom).emit("player-left", {
        playerId: socket.id
      });
    }
  });
});

server.listen(PORT, () => {
  console.log("SYBLOCKS server running on port " + PORT);
});
