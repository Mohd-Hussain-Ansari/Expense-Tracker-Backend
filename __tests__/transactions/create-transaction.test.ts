import request from "supertest";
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

describe("Transaction API - Create Transaction (POST)", () => {
    let testContext: TestContext;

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
    });

    it("should create a new transaction successfully", async () => {
        const newTransaction = {
            type: TransactionType.EXPENSE,
            amount: 100.50,
            description: "Grocery shopping",
            category: CategoryType.GROCERIES,
            date: new Date().toISOString(),
        };

        const response = await request(API_URL)
            .post("/api/v1/transactions")
            .set("Authorization", `Bearer ${testContext.authToken}`)
            .send(newTransaction)
            .expect(201);

        expect(response.body).toHaveProperty("_id");
        expect(response.body.type).toBe(newTransaction.type);
        expect(response.body.amount).toBe(newTransaction.amount);
        expect(response.body.description).toBe(newTransaction.description);
        expect(response.body.category).toBe(newTransaction.category);
        expect(response.body.isDeleted).toBe(false);
    });

    it("should fail without authentication", async () => {
        const newTransaction = {
            type: TransactionType.EXPENSE,
            amount: 50,
            description: "Test",
            category: CategoryType.ENTERTAINMENT,
            date: new Date().toISOString(),
        };

        await request(API_URL)
            .post("/api/v1/transactions")
            .send(newTransaction)
            .expect(401);
    });

    it("should fail with invalid transaction type", async () => {
        const invalidTransaction = {
            type: "INVALID_TYPE",
            amount: 100,
            description: "Test",
            category: CategoryType.ENTERTAINMENT,
            date: new Date().toISOString(),
        };

        const response = await request(API_URL)
            .post("/api/v1/transactions")
            .set("Authorization", `Bearer ${testContext.authToken}`)
            .send(invalidTransaction)
            .expect(400);

        expect(response.body).toHaveProperty("error");
    });

    it("should fail with negative amount", async () => {
        const invalidTransaction = {
            type: TransactionType.EXPENSE,
            amount: -50,
            description: "Test",
            category: CategoryType.ENTERTAINMENT,
            date: new Date().toISOString(),
        };

        const response = await request(API_URL)
            .post("/api/v1/transactions")
            .set("Authorization", `Bearer ${testContext.authToken}`)
            .send(invalidTransaction)
            .expect(400);

        expect(response.body).toHaveProperty("error");
    });

    it("should fail with missing required fields", async () => {
        const invalidTransaction = {
            amount: 100,
            description: "Test",
        };

        const response = await request(API_URL)
            .post("/api/v1/transactions")
            .set("Authorization", `Bearer ${testContext.authToken}`)
            .send(invalidTransaction)
            .expect(400);

        expect(response.body).toHaveProperty("error");
    });
});
