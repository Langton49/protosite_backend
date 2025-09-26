import { Router, Request, Response } from "express";
import crypto from "crypto";
import { uploadQueue } from "../../utils/redis/queues/queue";
import { processStore } from "../../utils/response_objects/responses";

const designUploadRoute = Router();

async function receiveImageUpload(req: Request, res: Response) {
  try {
    const imageUrl = req.body?.imageUrl;
    if (!imageUrl || typeof imageUrl !== "string")
      return res.status(400).json({
        error: "Malformed or invalid URL",
      });

    const processId =
      Date.now().toString() + crypto.randomBytes(2).toString("hex");
    processStore.set(processId, {
      status: "uploading",
      creationTime: new Date(),
    });

    await uploadQueue.add("upload-job", { imageUrl, processId });

    res.json({
      success: true,
      message: "Image Uploaded Successfully. Awaiting Results...",
      processId,
    });
  } catch (error) {
    console.error("Upload job error: ", error);
    res.status(500).json({
      error: "Image upload failed. Try again shortly.",
    });
  }
}

designUploadRoute.post("/upload", receiveImageUpload);
export default designUploadRoute;
