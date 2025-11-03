import request from "supertest";
import mongoose from "mongoose";
import { UserModel } from "../../src/models/user/User.model.js";
import { TransactionModel } from "../../src/models/transaction/Transaction.model.js";

const API_URL = process.env.API_URL || "http://localhost:3000";

export interface TestContext {
    authToken: string;
    userId: string;
    testEmail: string;
}

export async function setupTestUser(): Promise<TestContext> {
    const testEmail = `transaction-${Date.now()}-${Math.random().toString(36).substring(7)}@example.com`;

    const response = await request(API_URL)
        .post("/api/v1/auth/register")
        .send({
            email: testEmail,
            password: "password123",
            name: "Transaction User",
        });

    if (response.status !== 201) {
        throw new Error(`Failed to register user: ${response.status} - ${JSON.stringify(response.body)}`);
    }

    if (!response.body.token || !response.body.user || !response.body.user.id) {
        throw new Error(`Invalid registration response structure: ${JSON.stringify(response.body)}`);
    }

    return {
        authToken: response.body.token,
        userId: response.body.user.id,
        testEmail,
    };
}

export async function cleanupTestUser(testEmail: string): Promise<void> {
    await UserModel.deleteOne({ email: testEmail });
    await TransactionModel.deleteMany({});
}

export async function connectTestDatabase(): Promise<void> {
    if (mongoose.connection.readyState === 0) {
        await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/expense-tracker-test");
    }
}

export async function clearTransactions(): Promise<void> {
    await TransactionModel.deleteMany({});
}

export async function closeTestDatabase(): Promise<void> {
    await mongoose.connection.close();
}

export { API_URL };
