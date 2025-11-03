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

describe("Transaction API - Update Transaction (PUT /:id)", () => {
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
            description: "Original description",
            category: CategoryType.GROCERIES,
            date: new Date(),
            isDeleted: false,
        });
        transactionId = transaction._id.toString();
    });

    it("should update a transaction successfully", async () => {
        const updates = {
            type: TransactionType.EXPENSE,
            amount: 150,
            description: "Updated description",
            category: CategoryType.ENTERTAINMENT,
            date: new Date().toISOString(),
        };

        const response = await request(API_URL)
            .put(`/api/v1/transactions/${transactionId}`)
            .set("Authorization", `Bearer ${testContext.authToken}`)
            .send(updates)
            .expect(200);

        expect(response.body.amount).toBe(150);
        expect(response.body.description).toBe("Updated description");
        expect(response.body.category).toBe(CategoryType.ENTERTAINMENT);
    });

    it("should fail with invalid ObjectId", async () => {
        const response = await request(API_URL)
            .put("/api/v1/transactions/invalid-id")
            .set("Authorization", `Bearer ${testContext.authToken}`)
            .send({ amount: 200 })
            .expect(400);

        expect(response.body.error).toBe("Invalid ID format");
    });

    it("should return 404 for non-existent transaction", async () => {
        const fakeId = new mongoose.Types.ObjectId().toString();

        const response = await request(API_URL)
            .put(`/api/v1/transactions/${fakeId}`)
            .set("Authorization", `Bearer ${testContext.authToken}`)
            .send({
                type: TransactionType.EXPENSE,
                amount: 200,
                description: "Test",
                category: CategoryType.ENTERTAINMENT,
                date: new Date().toISOString(),
            })
            .expect(404);

        expect(response.body.error).toBe("Transaction not found");
    });

    it("should fail without authentication", async () => {
        await request(API_URL)
            .put(`/api/v1/transactions/${transactionId}`)
            .send({ amount: 200 })
            .expect(401);
    });
});
