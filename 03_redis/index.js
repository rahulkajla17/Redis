import express from "express";
import { Redis } from "ioredis";

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");
const bannerKey = "banner:app";

app.post("/banner", async (req, res) => {
  const { message } = req.body;
  await redis.set(bannerKey, message || "Welcome to my app!");
  res.json({ success: true });
});

app.get("/banner", async (req, res) => {
  const message = await redis.get(bannerKey);
  res.json({ banner: message });
});

app.delete("/banner", async (req, res) => {
  await redis.del(bannerKey);
  res.json({ success: true });
});

app.get("/banner/exists", async (req, res) => {
  const exists = await redis.exists(bannerKey);
  res.json({ exists: exists });
});

app.listen(3000, () => {
  console.log("Server is running on port 3000 https://localhost:3000");
});
