import { Router } from "express";
import sseRouter from "./sse_route";

const mainGenerationRouter = Router();
mainGenerationRouter.use(sseRouter);

export default mainGenerationRouter;
