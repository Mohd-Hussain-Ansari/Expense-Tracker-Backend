import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    PORT: z.string().default("5000"),
    MONGODB_URI: z.string().min(1, "MONGODB_URI is required").url("MONGODB_URI must be a valid URL"),
    FRONTEND_ORIGIN: z.string().min(1, "FRONTEND_ORIGIN is required"),
    SWAGGER_USERNAME: z.string(),
    SWAGGER_PASSWORD: z.string(),
    JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    console.error("Invalid environment variables:");
    console.error(parsed.error.format());
    process.exit(1);
}

export const ENV = parsed.data;
export type Env = z.infer<typeof envSchema>;
