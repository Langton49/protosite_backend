import { Worker } from "bullmq";
import { codeGenerationQueue } from "../queues/queue";
import openAiClient from "../../genai_utils/model";
import { processStore } from "../../response_objects/responses";
import { connection } from "../redis";

new Worker(
  "analyze",
  async (job) => {
    const { processId } = job.data;
    const process = processStore.get(processId);

    if (!process || process.status !== "uploaded")
      throw new Error("Process not found");

    process.status = "analyzing";
    processStore.set(processId, process);

    const imageDescription = await openAiClient.getImageDesc(
      process.imageBuffer
    );

    process.imageDescription = imageDescription;
    process.status = "analyzed";
    processStore.set(processId, process);

    await codeGenerationQueue.add("generation-job", { processId });
  },
  {
    connection: connection,
  }
);
