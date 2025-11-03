import { Request, Response } from "express";
import { TransactionModel } from "../models/transaction/Transaction.model.js";
import { createTransactionDto } from "../dto/transaction.dto.js";
export const createTransaction = async (req: Request, res: Response) => {
    try {
        const parseResult = createTransactionDto.safeParse(req.body);
        if (!parseResult.success) {
            return res.status(400).json({ error: "Validation failed", details: parseResult.error.issues });
        }
        const { _id, createdAt, updatedAt, ...data } = parseResult.data as any;
        const transaction = new TransactionModel(data);
        const saved = await transaction.save();
        res.status(201).json(saved);
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        res.status(500).json({ error: "Failed to create transaction", details: message });
    }
};


export const getAllTransactions = async (req: Request, res: Response) => {
    try {
        const { type, category, startDate, endDate } = req.query;
        const filter: any = {
            isDeleted: false,
            ...(type && { type }),
            ...(category && { category }),
            ...((startDate || endDate) && {
                date: {
                    ...(startDate && { $gte: new Date(startDate as string) }),
                    ...(endDate && { $lte: new Date(endDate as string) })
                }
            })
        };
        const transactions = await TransactionModel.find(filter);
        res.json(transactions);
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        res.status(500).json({ error: "Failed to fetch transactions", details: message });
    }
};


export const getTransactionById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const transaction = await TransactionModel.findOne({ _id: id, isDeleted: false });
        if (!transaction) {
            return res.status(404).json({ error: "Transaction not found" });
        }
        res.json(transaction);
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        res.status(500).json({ error: "Failed to fetch transaction", details: message });
    }
};



export const updateTransaction = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const parseResult = createTransactionDto.safeParse(req.body);
        if (!parseResult.success) {
            return res.status(400).json({ error: "Validation failed", details: parseResult.error.issues });
        }
        const { _id, createdAt, updatedAt, ...data } = parseResult.data as any;
        const updated = await TransactionModel.findOneAndUpdate(
            { _id: id, isDeleted: false },
            data,
            { new: true }
        );
        if (!updated) {
            return res.status(404).json({ error: "Transaction not found" });
        }
        res.json(updated);
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        res.status(500).json({ error: "Failed to update transaction", details: message });
    }
};


export const deleteTransaction = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const deleted = await TransactionModel.findOneAndUpdate(
            { _id: id, isDeleted: false },
            { isDeleted: true },
            { new: true }
        );
        if (!deleted) {
            return res.status(404).json({ error: "Transaction not found" });
        }
        res.json({ message: "Transaction soft deleted" });
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        res.status(500).json({ error: "Failed to delete transaction", details: message });
    }
};
