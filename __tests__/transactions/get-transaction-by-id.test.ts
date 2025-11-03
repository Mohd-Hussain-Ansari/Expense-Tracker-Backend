import request from "supertest";
import mongoose from "mongoose";
import { TransactionModel } from "../../src/models/transaction/Transaction.model.js";
import { TransactionType, CategoryType } from "../../src/models/transaction/Transaction.types.js";
import {
    setupTestUser,
    cleanupTestUser,
    connectTestDatabase,
    clearTransactions,
    closeTestDatabase,
    API_URL,
    type TestContext,
} from "./test-helper.js";

describe("Transaction API - Get Transaction by ID (GET /:id)", () => {
    let testContext: TestContext;
    let transactionId: string;

    beforeAll(async () => {
        await connectTestDatabase();
        await clearTransactions();
        testContext = await setupTestUser();
    });

    afterAll(async () => {
        await cleanupTestUser(testContext.testEmail);
        await closeTestDatabase();
    });

    beforeEach(async () => {
        await clearTransactions();

        const transaction = await TransactionModel.create({
            type: TransactionType.INCOME,
            amount: 1000,
            description: "Test transaction",
            category: CategoryType.SALARY,
            date: new Date(),
            isDeleted: false,
        });
        transactionId = transaction._id.toString();
    });

    it("should get a transaction by ID", async () => {
        const response = await request(API_URL)
            .get(`/api/v1/transactions/${transactionId}`)
            .set("Authorization", `Bearer ${testContext.authToken}`)
            .expect(200);

        expect(response.body._id).toBe(transactionId);
        expect(response.body.amount).toBe(1000);
    });

    it("should fail with invalid ObjectId format", async () => {
        const response = await request(API_URL)
            .get("/api/v1/transactions/invalid-id")
            .set("Authorization", `Bearer ${testContext.authToken}`)
            .expect(400);

        expect(response.body.error).toBe("Invalid ID format");
    });

    it("should return 404 for non-existent transaction", async () => {
        const fakeId = new mongoose.Types.ObjectId().toString();

        const response = await request(API_URL)
            .get(`/api/v1/transactions/${fakeId}`)
            .set("Authorization", `Bearer ${testContext.authToken}`)
            .expect(404);

        expect(response.body.error).toBe("Transaction not found");
    });

    it("should fail without authentication", async () => {
        await request(API_URL)
            .get(`/api/v1/transactions/${transactionId}`)
            .expect(401);
    });
});
