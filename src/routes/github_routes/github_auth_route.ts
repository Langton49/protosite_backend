import { Router, Request, Response } from "express";
import { createSession } from "../../utils/github_utils/github_auth_sessions";
import { createJwtMiddleware } from "../../canva_utils/jwt_middleware";
import crypto from "crypto";
import dotenv from "dotenv";

dotenv.config();
const canvaAppId: string | null = process.env.CANVA_APP_ID || null;
if (!canvaAppId) {
  throw new Error("CANVA_APP_ID environment variable is not set.");
}
const githubAuthRoute = Router();
const githubClientId = process.env.GITHUB_CLIENT_ID;

function handleAuthCodeRequest(req: Request, res: Response) {
  try {
    if (!githubClientId) {
      return res.status(500).json({
        error: "GitHub OAuth not configured.",
      });
    }

    console.log("Generated");
    const jwt = req.headers.authorization?.replace("Bearer ", "");
    const state = crypto.randomBytes(32).toString("hex");

    createSession(state, req.canva.userId);

    const authUrl = `https://github.com/login/oauth/authorize?client_id=${githubClientId}&scope=repo&state=${state}&redirect_uri=${encodeURIComponent(
      `${req.protocol}://${req.get("host")}/github/callback`
    )}`;

    res.json({
      authUrl,
      state,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Failed to initiate GitHub authentication",
    });
  }
}

githubAuthRoute.get(
  "/auth",
  createJwtMiddleware(canvaAppId),
  handleAuthCodeRequest
);
export default githubAuthRoute;
