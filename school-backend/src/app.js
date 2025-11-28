import express from "express";
import cors from "cors";
import routes from "./routes";
import { errorHandler } from "./utils/errorHandler";
import requestLogger from "./middlewares/logger.middleware";
const app = express();
app.use(cors());
app.use(express.json());
app.use(requestLogger);
// All routes
app.use("/api", routes);
// Global error handler
app.use(errorHandler);
export default app;
//# sourceMappingURL=app.js.map