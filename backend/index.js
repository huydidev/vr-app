import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/message", (req, res) => {
  res.json({ message: "Hello mấy ní! Đây là API từ backend đã cài nè" });
});

app.listen(PORT, () => {
  console.log(
    `Server đang chạy ở đây nè nhưng đừng có DDOS nhó: http://localhost:${PORT}`,
  );
});
