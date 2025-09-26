import { Router, Request, Response } from "express";
import {
  getSession,
  githubAuthSessionsCleanup,
  setAuthenticatedSession,
} from "../../utils/github_utils/github_auth_sessions";
import path from "path";
import dotenv from "dotenv";
dotenv.config();

const githubCallbackRoute = Router();
const githubClientId = process.env.GITHUB_CLIENT_ID;
const githubClientSecret = process.env.GITHUB_CLIENT_SECRET;

async function handleAuthCallback(req: Request, res: Response) {
  try {
    const { code, state } = req.query;

    if (
      !code ||
      !state ||
      typeof code !== "string" ||
      typeof state !== "string"
    )
      return res.status(400).send("Invalid callback parameters");

    const session = getSession(state);
    if (!session)
      return res.status(400).send("Invalid or expired authentication session");

    const tokenResponse = await fetch(
      "https://github.com/login/oauth/access_token",
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client_id: githubClientId,
          client_secret: githubClientSecret,
          code,
          redirect_uri: `${req.protocol}://${req.get("host")}/github/callback`,
        }),
      }
    );

    const tokenData = await tokenResponse.json();

    if (tokenData.access_token) {
      session.token = tokenData.access_token;
      setAuthenticatedSession(session);
      githubAuthSessionsCleanup();
      res
        .status(200)
        .sendFile(
          path.join(
            __dirname,
            "../../../public/html_response_files/github_auth_success.html"
          )
        );
    } else {
      throw new Error("Failed to obtain access token");
    }
  } catch (error) {
    res
      .status(500)
      .sendFile(
        path.join(
          __dirname,
          "../../../public/html_response_files/github_auth_fail.html"
        )
      );
  }
}

githubCallbackRoute.get("/callback", handleAuthCallback);
export default githubCallbackRoute;
