import { Queue } from "bullmq";
import { connection } from "../redis";

export const uploadQueue = new Queue("upload", { connection });
export const analysisQueue = new Queue("analyze", { connection });
export const codeGenerationQueue = new Queue("generate", { connection });
