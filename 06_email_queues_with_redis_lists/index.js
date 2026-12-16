import express from "express";
import { Redis } from "ioredis";

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

const QUEUE_KEY = "queue:emails";
app.post("/emails", async (req, res) => {
  const job = {
    to: req.body.to,
    subject: req.body.subject || "No subject",
    body: req.body.body || "No body",
    createdAt: new Date().toISOString(),
  };
  await redis.lpush(QUEUE_KEY, JSON.stringify(job));
  res.json({ status: "queued", job });
});

app.get("/emails/process-one", async (req, res) => {
  const raw_job = await redis.rpop(QUEUE_KEY);
  if (!raw_job) {
    return res.json({ message: "No job Found" });
  }
  const parsedJob = JSON.parse(raw_job);
  res.json({ status: "processed", job: parsedJob });
});

app.get("/list/length", async (req, res) => {
  const length = await redis.llen(QUEUE_KEY);
  res.json({ length });
});

app.listen(3000, () => {
  console.log("server is running at http://localhost:3000");
});
