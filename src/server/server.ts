import { createBaseServer } from "../canva_utils/base_backend/create";
import masterRouter from "../routes/master_router";
import "../utils/redis/workers/analyze_image_worker";
import "../utils/redis/workers/generate_code_worker";
import "../utils/redis/workers/upload_image_worker";

const server = createBaseServer(masterRouter);
const port = process.env.CANVA_BACKEND_PORT || 3002;
server.start(port);
