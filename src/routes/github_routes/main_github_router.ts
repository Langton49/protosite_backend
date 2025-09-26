import { Router } from "express";
import githubAuthRoute from "./github_auth_route";
import githubAuthStatusRoute from "./github_auth_status_route";
import githubCallbackRoute from "./github_callback_route";
import githubExportRoute from "./github_export_route";
import githubAuthRedirectRoute from "./github_auth_redirect";

const mainGithubRouter = Router();
mainGithubRouter.use(githubAuthRoute);
mainGithubRouter.use(githubAuthStatusRoute);
mainGithubRouter.use(githubCallbackRoute);
mainGithubRouter.use(githubExportRoute);
mainGithubRouter.use(githubAuthRedirectRoute);

export default mainGithubRouter;
