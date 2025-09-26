import { Router, Request, Response } from "express";
import { processStore } from "../../utils/response_objects/responses";

const getProjectRoute = Router();

function retrieveProject(req: Request, res: Response) {
  const { processId } = req.params;
  console.log("Retrieving project for processId:", processId);

  const process = processStore.get(processId);
  if (!process) {
    console.error("Process not found for ID:", processId);
    return res.status(404).json({ error: "Process not found" });
  }

  console.log("Process found:", process);
  res.json({
    success: true,
    project: process.project,
    status: process.status,
  });
}

getProjectRoute.get("/download/:processId", retrieveProject);
export default getProjectRoute;
