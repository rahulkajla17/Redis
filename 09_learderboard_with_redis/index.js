import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

const learderboard = new Redis(
  process.env.REDIS_URL || "redis://localhost:6379",
);

const LeaderboardKEY = "game_leaderboard";

app.post("/leaderboard/score", async (req, res) => {
  const entries = Array.isArray(req.body) ? req.body : [req.body];
  for (const entry of entries) {
    const { userId, score } = entry;
    await learderboard.zincrby(LeaderboardKEY, score, userId);
  }
  res.json({
    message:
      "Scores added successfully to the leaderboard for the provided user(s).",
  });
});

app.get("/leaderboard", async (req, res) => {
  const topPlayers = await learderboard.zrevrange(
    LeaderboardKEY,
    0,
    9,
    "WITHSCORES",
  );
  const leaderboard = [];
  for (let i = 0; i < topPlayers.length; i += 2) {
    leaderboard.push({
      userId: topPlayers[i],
      score: parseInt(topPlayers[i + 1], 10),
    });
  }
  res.json({ topPlayers: leaderboard });
});

app.get("/leaderboard/:userId/rank", async (req, res) => {
  const { userId } = req.params;
  const rank = await learderboard.zrevrank(LeaderboardKEY, userId);
  res.json({ rank });
});

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});
