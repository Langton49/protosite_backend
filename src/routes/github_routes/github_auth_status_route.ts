import { Router, Request, Response } from "express";
import {
  getSession,
  deleteSession,
} from "../../utils/github_utils/github_auth_sessions";

const githubAuthStatusRoute = Router();

function getGithubAuthStatus(req: Request, res: Response) {
  try {
    const { state } = req.params;

    if (!state || typeof state !== "string")
      return res.status(400).json({
        error: "Invalid State Parameter",
      });

    const session = getSession(state);

    if (!session)
      return res.status(404).json({
        error: "No session found",
      });

    const authenticated = !!session.token;
    if (!authenticated) {
      if (Date.now() - session.creationTime > 10 * 60 * 1000) {
        deleteSession(state);
        return res.status(408).json({
          authenticated: authenticated,
          error: "Github authentication session expired",
        });
      }

      return res.json({
        authenticated: authenticated,
        token: session.token || null,
      });
    }
    return res.json({
      authenticated: authenticated,
      token: session.token || null,
    });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to verify authorization",
    });
  }
}

githubAuthStatusRoute.get("/status/:state", getGithubAuthStatus);
export default githubAuthStatusRoute;
