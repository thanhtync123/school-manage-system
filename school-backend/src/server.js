import "reflect-metadata";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.routes";
dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.use("/auth", authRoutes);
app.listen(4000, () => {
    console.log("🚀 Server running at http://localhost:4000");
});
//# sourceMappingURL=server.js.map