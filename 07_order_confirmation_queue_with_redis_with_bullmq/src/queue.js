import { Queue } from "bullmq";

const connection = {
  host: "localhost",
  port: 6379,
};

const emailQueue = new Queue("emailQueue", { connection });

export default emailQueue;
export { connection };
