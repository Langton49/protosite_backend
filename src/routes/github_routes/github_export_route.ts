import { Router, Request, Response } from "express";
import { createProject } from "../../utils/github_utils/github_repo_methods";
import { getAuthenticatedSession } from "../../utils/github_utils/github_auth_sessions";

const githubExportRoute = Router();

async function createNewGithubRepo(req: Request, res: Response) {
  const session = getAuthenticatedSession();
  const { projectData, repoName } = req.body;
  if (!session || !session.token) {
    return res
      .status(401)
      .json({ success: false, message: "GitHub session not authenticated." });
  }
  try {
    const result = await createProject(session.token, repoName, projectData);
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal server error." });
  }
}

githubExportRoute.post("/export", createNewGithubRepo);

export default githubExportRoute;
