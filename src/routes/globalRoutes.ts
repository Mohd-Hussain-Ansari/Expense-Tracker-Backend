import { Router, Request, Response } from "express";
import { createRequire } from "module";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "../docs/swagger.js";
import { basicAuth } from "../middlewares/basicAuth.js";

const require = createRequire(import.meta.url);
const pkg = require("../../package.json");

const router = Router();

router.get("/", (req: Request, res: Response) => {
    res.json({
        name: pkg.name || "expense-tracker",
        version: pkg.version || "0.0.0",
        uptime: process.uptime(),
        env: process.env.NODE_ENV || "development",
        endpoints: { docs: "/api/docs" },
    });
});

router.use("/docs", basicAuth, swaggerUi.serve, swaggerUi.setup(swaggerSpec));
router.get("/docs.json", basicAuth, (_req: Request, res: Response) => res.json(swaggerSpec));


/**
 * @openapi
 * /health:
 *   get:
 *     summary: Health check endpoint
 *     description: Returns the current status of the API service. Used for monitoring and uptime checks.
 *     tags:
 *       - System
 *     responses:
 *       200:
 *         description: Service is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: ok
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: "2025-11-02T12:00:00.000Z"
 */
router.get("/health", (req: Request, res: Response) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
});

/**
 * @openapi
 * /metrics:
 *   get:
 *     summary: Application metrics
 *     description: Returns basic runtime and memory usage metrics for monitoring purposes.
 *     tags:
 *       - System
 *     responses:
 *       200:
 *         description: Metrics snapshot
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 uptime:
 *                   type: number
 *                   example: 1234.56
 *                 memory:
 *                   type: object
 *                   properties:
 *                     rss:
 *                       type: integer
 *                       example: 23592960
 *                     heapTotal:
 *                       type: integer
 *                       example: 9347072
 *                     heapUsed:
 *                       type: integer
 *                       example: 7000000
 *                     external:
 *                       type: integer
 *                       example: 512000
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: "2025-11-02T12:01:23.456Z"
 */
router.get("/metrics", (req: Request, res: Response) => {
    const mem = process.memoryUsage();
    res.json({
        uptime: process.uptime(),
        memory: {
            rss: mem.rss,
            heapTotal: mem.heapTotal,
            heapUsed: mem.heapUsed,
            external: mem.external,
        },
        timestamp: new Date().toISOString(),
    });
});

/**
 * @openapi
 * /version:
 *   get:
 *     summary: Get API version
 *     description: Returns the current application version from package.json.
 *     tags:
 *       - System
 *     responses:
 *       200:
 *         description: Version information
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 version:
 *                   type: string
 *                   example: 1.0.0
 */
router.get("/version", (req: Request, res: Response) => {
    res.json({ version: pkg.version || "0.0.0" });
});

export default router;
