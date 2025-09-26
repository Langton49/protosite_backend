import { Worker } from "bullmq";
import { analysisQueue } from "../queues/queue";
import { processStore } from "../../response_objects/responses";
import { connection } from "../redis";

new Worker(
  "upload",
  async (job) => {
    const { imageUrl, processId } = job.data;
    console.log(imageUrl);
    const process = processStore.get(processId);

    const image = await fetch(imageUrl);

    if (!image.ok) throw new Error("Invalid image data");

    const imageBuffer = Buffer.from(await image.arrayBuffer());

    if (imageBuffer.length > 20 * 1024 * 1024)
      throw new Error("Image larger than 20MB");

    process.status = "uploaded";
    process.imageBuffer = imageBuffer;
    processStore.set(processId, process);

    await analysisQueue.add("analyze-job", { processId });
  },
  {
    connection: connection,
  }
);
