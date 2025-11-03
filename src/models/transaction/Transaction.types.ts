export enum TransactionType {
    INCOME = "income",
    EXPENSE = "expense",
}

export interface ITransaction {
    type: TransactionType;
    amount: number;
    description?: string;
    category: CategoryType;
    date: Date;
    isDeleted?: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

export enum CategoryType {
    SALARY = "salary",
    GROCERIES = "groceries",
    ENTERTAINMENT = "entertainment",
}