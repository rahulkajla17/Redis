import express from "express";
import emailQueue from "./queue";

const app = express();
app.use(express.json());

app.post("/emails", (req, res) => {
  const job = emailQueue.add(
    "send-welcome-email",
    {
      to: req.body.to,
      subject: req.body.subject || "No subject",
      body: req.body.body || "No body",
      createdAt: new Date().toISOString(),
    },
    {
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 1000,
      },
    },
  );
  // Add the job to the email queue
  res
    .status(201)
    .json({ message: "Email job created successfully.", jobId: job.id });
});

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});
