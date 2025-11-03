import mongoose, { Schema, Document } from "mongoose";
import { ITransaction, TransactionType } from "./Transaction.types.js";

const TransactionSchema = new Schema<ITransaction & Document>({
    type: { type: String, enum: Object.values(TransactionType), required: true },
    amount: { type: Number, required: true },
    description: { type: String },
    category: { type: String, required: true },
    date: { type: Date, required: true },
    isDeleted: { type: Boolean, default: false },
}, { timestamps: true });

export const TransactionModel = mongoose.model<ITransaction & Document>(
    "Transaction",
    TransactionSchema
);
