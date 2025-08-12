const express = require("express");
const { Server } = require("socket.io");

let io;

const initilizedSocket = (server) => {
  io = new Server(server, {
    cors: {
      credentials: true,
      origin: [
        "http://localhost:5173",
        "https://order-management-system-2hkt.vercel.app",
      ],
    },
  });

  io.on("connection", (socket) => {
    console.log("user connected : ", socket.id);
    socket.on("join_room", (user_id) => {
      socket.join(user_id);
      
      console.log(`User ${user_id} joined their room`);
    });

    socket.on("updated-status", ({ user_id, order }) => {
        console.log(user_id,"asdasdasdasdasdas")
        io.to(user_id).emit("updated-status", { order });
    });

    socket.on("disconnect", () => {
      console.log(" Socket disconnected:", socket.id);
    });
  });
};

const getIO = () => io;
module.exports = { initilizedSocket, getIO };
