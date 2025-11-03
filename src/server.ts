import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import { ENV } from "./config/env.js";
import apiRouter from "./routes/index.js";

const app = express();

app.use(
    cors({
        origin: ENV.FRONTEND_ORIGIN,
        methods: ["GET", "POST", "PUT", "DELETE"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

app.use(express.json());

await connectDB();

app.use("/api", apiRouter);

app.listen(ENV.PORT, () => {
    console.log(`Server running in ${ENV.NODE_ENV} on port ${ENV.PORT}`);
});
