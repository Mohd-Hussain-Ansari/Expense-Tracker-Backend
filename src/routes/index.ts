import { Router } from "express";
import globalRoutes from "./globalRoutes.js";
import transactionsRoutes from "./transactions.js";
import authRoutes from "./auth.js";

const router = Router();

router.use("/v1/transactions", transactionsRoutes);

router.use("/v1/auth", authRoutes);

router.use("/", globalRoutes);

export default router;
