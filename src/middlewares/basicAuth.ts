import { Request, Response, NextFunction } from "express";
import { ENV } from "../config/env.js";

export const basicAuth = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Basic ")) {
        res.setHeader("WWW-Authenticate", 'Basic realm="Swagger Documentation"');
        return res.status(401).json({ error: "Authentication required" });
    }

    const base64Credentials = authHeader.split(" ")[1];
    const credentials = Buffer.from(base64Credentials, "base64").toString("utf-8");
    const [username, password] = credentials.split(":");

    const validUsername = ENV.SWAGGER_USERNAME;
    const validPassword = ENV.SWAGGER_PASSWORD;

    if (username === validUsername && password === validPassword) {
        next();
    } else {
        res.setHeader("WWW-Authenticate", 'Basic realm="Swagger Documentation"');
        return res.status(401).json({ error: "Invalid credentials" });
    }
};
