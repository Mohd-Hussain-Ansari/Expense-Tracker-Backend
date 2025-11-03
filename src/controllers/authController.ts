import { Request, Response } from "express";
import { UserModel } from "../models/user/User.model.js";
import { registerDto, loginDto } from "../dto/auth.dto.js";
import jwt from "jsonwebtoken";
import { ENV } from "../config/env.js";

export const register = async (req: Request, res: Response) => {
    try {
        const parseResult = registerDto.safeParse(req.body);
        if (!parseResult.success) {
            return res.status(400).json({ error: "Validation failed", details: parseResult.error.issues });
        }

        const { email, password, name } = parseResult.data;

        const existingUser = await UserModel.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: "User already exists" });
        }

        const user = new UserModel({ email, password, name });
        await user.save();

        const token = jwt.sign(
            { userId: user._id, email: user.email },
            ENV.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.status(201).json({
            message: "User registered successfully",
            token,
            user: {
                id: user._id,
                email: user.email,
                name: user.name,
            },
        });
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        res.status(500).json({ error: "Failed to register user", details: message });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const parseResult = loginDto.safeParse(req.body);
        if (!parseResult.success) {
            return res.status(400).json({ error: "Validation failed", details: parseResult.error.issues });
        }

        const { email, password } = parseResult.data;

        const user = await UserModel.findOne({ email });
        if (!user) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const token = jwt.sign(
            { userId: user._id, email: user.email },
            ENV.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                email: user.email,
                name: user.name,
            },
        });
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        res.status(500).json({ error: "Failed to login", details: message });
    }
};
