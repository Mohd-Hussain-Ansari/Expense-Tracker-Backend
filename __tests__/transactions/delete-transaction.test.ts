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

describe("Transaction API - Delete Transaction (DELETE /:id)", () => {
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
            type: TransactionType.EXPENSE,
            amount: 100,
            description: "To be deleted",
            category: CategoryType.ENTERTAINMENT,
            date: new Date(),
            isDeleted: false,
        });
        transactionId = transaction._id.toString();
    });

    it("should soft delete a transaction", async () => {
        const response = await request(API_URL)
            .delete(`/api/v1/transactions/${transactionId}`)
            .set("Authorization", `Bearer ${testContext.authToken}`)
            .expect(200);

        expect(response.body.message).toBe("Transaction soft deleted");

        const deletedTransaction = await TransactionModel.findById(transactionId);
        expect(deletedTransaction?.isDeleted).toBe(true);
    });

    it("should not return soft-deleted transactions in GET requests", async () => {
        await request(API_URL)
            .delete(`/api/v1/transactions/${transactionId}`)
            .set("Authorization", `Bearer ${testContext.authToken}`)
            .expect(200);

        const response = await request(API_URL)
            .get("/api/v1/transactions")
            .set("Authorization", `Bearer ${testContext.authToken}`)
            .expect(200);

        expect(response.body.find((t: any) => t._id === transactionId)).toBeUndefined();
    });

    it("should fail with invalid ObjectId", async () => {
        const response = await request(API_URL)
            .delete("/api/v1/transactions/invalid-id")
            .set("Authorization", `Bearer ${testContext.authToken}`)
            .expect(400);

        expect(response.body.error).toBe("Invalid ID format");
    });

    it("should return 404 for non-existent transaction", async () => {
        const fakeId = new mongoose.Types.ObjectId().toString();

        const response = await request(API_URL)
            .delete(`/api/v1/transactions/${fakeId}`)
            .set("Authorization", `Bearer ${testContext.authToken}`)
            .expect(404);

        expect(response.body.error).toBe("Transaction not found");
    });

    it("should fail without authentication", async () => {
        await request(API_URL)
            .delete(`/api/v1/transactions/${transactionId}`)
            .expect(401);
    });
});
