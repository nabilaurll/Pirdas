const express = require("express");
const http = require("http");
const socketIO = require("socket.io");
const mysql = require("mysql");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = socketIO(server, { cors: { origin: "*" } });

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "iot_kompos",
});

io.on("connection", (socket) => {
  console.log("Client connected");

  socket.on("sensorData", (data) => {
    db.query(
      "INSERT INTO sensor_data (suhu_udara, kelembapan, suhu_kompos, gas) VALUES (?,?,?,?)",
      [data.suhu, data.kelembapan, data.suhu_kompos, data.gas]
    );
    io.emit("updateData", data);
  });

  socket.on("control", (cmd) => {
    io.emit("control", cmd);
  });
});

db.connect((err) => {
  if (err) throw err;
  console.log("Database connected");
});

server.listen(3000, () => console.log("Server running on port 3000"));
