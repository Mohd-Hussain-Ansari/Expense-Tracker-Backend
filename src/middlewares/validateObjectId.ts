import { Request, Response, NextFunction } from "express";

export const validateObjectId = (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(400).json({ error: "Invalid ID format" });
    }
    next();
};
