const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let players = [];
let board = Array(9).fill(null);
let turn = "X";

io.on("connection", (socket) => {

  if (players.length >= 2) {
    socket.emit("full");
    return;
  }

  players.push(socket);
  socket.symbol = players.length === 1 ? "X" : "O";
  socket.emit("symbol", socket.symbol);

  socket.on("move", (index) => {
    if (board[index]) return;
    if (socket.symbol !== turn) return;

    board[index] = socket.symbol;
    turn = turn === "X" ? "O" : "X";

    io.emit("update", board);
  });

  socket.on("disconnect", () => {
    players = [];
    board = Array(9).fill(null);
    turn = "X";
    io.emit("reset");
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log("Server jalan di port", PORT);
});
