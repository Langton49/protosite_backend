// TOBE USED IN PRODUCTION

import { Router, Request, Response } from "express";
import { getSession } from "../../utils/github_utils/github_auth_sessions";
import dotenv from "dotenv";

dotenv.config();

const githubAuthRedirectRoute = Router();
const githubClientId = process.env.GITHUB_CLIENT_ID;

function handleAuthRedirect(req: Request, res: Response) {
  try {
    const { session } = req.query;

    if (!session || typeof session !== "string") {
      return res.status(400).json({
        error: "Invalid session parameter",
      });
    }
    const sessionData = getSession(session);
    if (!sessionData) {
      return res.status(400).send("Invalid or expired session");
    }

    const authUrl = `https://github.com/login/oauth/authorize?client_id=${githubClientId}&scope=repo&state=${session}&redirect_uri=${encodeURIComponent(
      `${req.protocol}://${req.get("host")}/github/callback`
    )}`;

    res.redirect(authUrl);
  } catch (error) {
    console.error("Redirect error:", error);
    res.status(500).send("Authentication error");
  }
}

githubAuthRedirectRoute.get("/redirect", handleAuthRedirect);
export default githubAuthRedirectRoute;
