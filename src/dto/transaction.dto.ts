
import { z } from "zod";
import { TransactionType, CategoryType } from "../models/transaction/Transaction.types.js";

export const createTransactionDto = z.object({
    type: z.enum([TransactionType.INCOME, TransactionType.EXPENSE]),
    amount: z.number().positive(),
    description: z.string().optional(),
    category: z.enum(Object.values(CategoryType) as [CategoryType]),
    date: z.preprocess((val) => new Date(val as string), z.date()),
});
