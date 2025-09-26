import { Router } from "express";
import mainGithubRouter from "./github_routes/main_github_router";
import mainProjectRouter from "./project_routes/main_project_router";
import mainGenerationRouter from "./model_routes/main_generation_router";
import { corsMiddleware } from "../middleware/cors_middleware";

const masterRouter = Router();

// Routes
masterRouter.use(corsMiddleware);
masterRouter.use("/github", mainGithubRouter);
masterRouter.use("/project", mainProjectRouter);
masterRouter.use("/generate", mainGenerationRouter);

export default masterRouter;
