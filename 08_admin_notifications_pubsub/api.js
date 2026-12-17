import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

const publisher = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

app.post("/notifications", async (req, res) => {
  const payload = req.body;
  const message = JSON.stringify({
    to: payload.to,
    subject: payload.subject || "No subject",
    body: payload.body || "No body",
    createdAt: new Date().toISOString(),
  });
  const receiver = await publisher.publish("notifications", message);
  res.json({ message: "Notification published successfully.", receiver });
});

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});
