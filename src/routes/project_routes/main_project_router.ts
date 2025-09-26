import { Router } from "express";
import designUploadRoute from "./design_upload_route";
import getProjectRoute from "./get_project_route";

const mainProjectRouter = Router();
mainProjectRouter.use(designUploadRoute);
mainProjectRouter.use(getProjectRoute);

export default mainProjectRouter;
