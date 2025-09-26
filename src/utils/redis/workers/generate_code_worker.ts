import { Worker } from "bullmq";
import { processStore } from "../../response_objects/responses";
import openAiClient from "../../genai_utils/model";
import { buildFileTree, ProjectSchema } from "../../genai_utils/schemas";
import { clients } from "../../response_objects/responses";
import { connection } from "../redis";

new Worker(
  "generate",
  async (job) => {
    console.log("Worker started processing job:", job.id);
    console.log("Job data:", job.data);

    const { processId } = job.data;
    console.log("Processing for processId:", processId);

    const process = processStore.get(processId);
    console.log("Process found in store:", process ? "Yes" : "No");
    console.log("Current process status:", process?.status);

    let project = ProjectSchema.getProjectSchema();
    console.log("Initial project schema created");

    if (!process || process.status !== "analyzed") {
      console.error("Process validation failed:", {
        processExists: !!process,
        currentStatus: process?.status,
        expectedStatus: "analyzed",
      });
      throw new Error("Process not found");
    }

    console.log("Updating process status to 'generating'");
    process.status = "generating";
    processStore.set(processId, process);
    console.log("Process status updated and stored");

    console.log(
      "Starting code generation with image description:",
      process.imageDescription
    );
    const generatedCode = await openAiClient.generateCode(
      process.imageDescription
    );
    console.log("Code generation completed.");

    console.log("Building file tree from generated code");
    project = buildFileTree(generatedCode);
    console.log("File tree built successfully");

    console.log("Updating process status to 'completed'");
    process.status = "completed";
    process.project = project;
    processStore.set(processId, process);
    console.log("Process completed and stored with project data");

    console.log("Checking for SSE client connection for processId:", processId);
    if (clients.has(processId)) {
      console.log("SSE client found, sending completion event");
      const client = clients.get(processId);
      client?.write(`event: complete\ndata: ${processId}\n\n`);
      console.log("Completion event sent to client");

      client?.end();
      console.log("SSE connection ended");

      clients.delete(processId);
      console.log(
        "Client removed from clients map. Remaining clients:",
        clients.size
      );
    } else {
      console.log("No SSE client found for processId:", processId);
      console.log("Current clients in map:", Array.from(clients.keys()));
    }

    console.log("Worker job completed successfully for processId:", processId);
  },
  {
    connection: connection,
  }
);

console.log("Worker 'generate' initialized and waiting for jobs");
