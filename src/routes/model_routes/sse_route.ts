import { Router, Request, Response } from "express";
import { clients } from "../../utils/response_objects/responses";
import { processStore } from "../../utils/response_objects/responses";
import { createJwtMiddleware } from "../../canva_utils/jwt_middleware";
import { getTokenFromQueryString } from "../../canva_utils/jwt_middleware/jwt_middleware";

const sseRouter = Router();

const queryTokenMiddleware = createJwtMiddleware(
  "AAGq8NegeAk",
  getTokenFromQueryString
);

function sendSseEvent(req: Request, res: Response) {
  const { processId } = req.params;
  console.log("SSE connection requested for processId:", processId);

  const process = processStore.get(processId);
  console.log("Process found in store:", process ? "Yes" : "No");

  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });

  console.log("SSE headers sent, sending ping event");
  res.write("event: ping\ndata: connected\n\n");

  clients.set(processId, res);
  console.log("Client added to clients map. Total clients:", clients.size);

  let lastStatus: String = process?.status;
  console.log("Initial process status:", lastStatus);

  const interval = setInterval(() => {
    const process = processStore.get(processId);
    const currentStatus = process?.status ?? "unknown";

    if (process?.status !== lastStatus) {
      console.log(
        "Process status changed from",
        lastStatus,
        "to",
        currentStatus
      );
      lastStatus = process?.status ?? "unknown";
      res.write(`event: update\ndata: ${lastStatus}\n\n`);
      console.log("Sent status update event:", lastStatus);
    }

    console.log("Sending periodic update event:", currentStatus);
    res.write(`event: update\ndata: ${currentStatus}\n\n`);
  }, 2000);

  req.on("close", () => {
    console.log("Client disconnected for processId:", processId);
    clearInterval(interval);
    clients.delete(processId);
    console.log(
      "Client removed from clients map. Total clients:",
      clients.size
    );
  });
}

sseRouter.get("/events/:processId", queryTokenMiddleware, sendSseEvent);
export default sseRouter;
