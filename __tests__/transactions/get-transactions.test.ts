import request from "supertest";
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

describe("Transaction API - Get All Transactions (GET)", () => {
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

        await TransactionModel.create([
            {
                type: TransactionType.INCOME,
                amount: 5000,
                description: "Salary",
                category: CategoryType.SALARY,
                date: new Date("2024-01-15"),
                isDeleted: false,
            },
            {
                type: TransactionType.EXPENSE,
                amount: 100,
                description: "Groceries",
                category: CategoryType.GROCERIES,
                date: new Date("2024-01-20"),
                isDeleted: false,
            },
            {
                type: TransactionType.EXPENSE,
                amount: 50,
                description: "Entertainment",
                category: CategoryType.ENTERTAINMENT,
                date: new Date("2024-02-01"),
                isDeleted: false,
            },
            {
                type: TransactionType.EXPENSE,
                amount: 200,
                description: "Deleted transaction",
                category: CategoryType.ENTERTAINMENT,
                date: new Date("2024-01-10"),
                isDeleted: true,
            },
        ]);
    });

    it("should get all transactions (excluding deleted)", async () => {
        const response = await request(API_URL)
            .get("/api/v1/transactions")
            .set("Authorization", `Bearer ${testContext.authToken}`)
            .expect(200);

        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body.length).toBe(3);
        expect(response.body.every((t: any) => !t.isDeleted)).toBe(true);
    });

    it("should filter by transaction type", async () => {
        const response = await request(API_URL)
            .get("/api/v1/transactions")
            .query({ type: TransactionType.EXPENSE })
            .set("Authorization", `Bearer ${testContext.authToken}`)
            .expect(200);

        expect(response.body.length).toBe(2);
        expect(response.body.every((t: any) => t.type === TransactionType.EXPENSE)).toBe(true);
    });

    it("should filter by category", async () => {
        const response = await request(API_URL)
            .get("/api/v1/transactions")
            .query({ category: CategoryType.GROCERIES })
            .set("Authorization", `Bearer ${testContext.authToken}`)
            .expect(200);

        expect(response.body.length).toBe(1);
        expect(response.body[0].category).toBe(CategoryType.GROCERIES);
    });

    it("should filter by date range", async () => {
        const response = await request(API_URL)
            .get("/api/v1/transactions")
            .query({
                startDate: "2024-01-15",
                endDate: "2024-01-25",
            })
            .set("Authorization", `Bearer ${testContext.authToken}`)
            .expect(200);

        expect(response.body.length).toBe(2);
    });

    it("should combine multiple filters", async () => {
        const response = await request(API_URL)
            .get("/api/v1/transactions")
            .query({
                type: TransactionType.EXPENSE,
                category: CategoryType.GROCERIES,
            })
            .set("Authorization", `Bearer ${testContext.authToken}`)
            .expect(200);

        expect(response.body.length).toBe(1);
        expect(response.body[0].category).toBe(CategoryType.GROCERIES);
        expect(response.body[0].type).toBe(TransactionType.EXPENSE);
    });

    it("should fail without authentication", async () => {
        await request(API_URL)
            .get("/api/v1/transactions")
            .expect(401);
    });
});
