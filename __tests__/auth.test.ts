import request from "supertest";
import mongoose from "mongoose";
import { UserModel } from "../src/models/user/User.model.js";

const API_URL = process.env.API_URL || "http://localhost:3000";

describe("Auth API Tests", () => {
    const timestamp = Date.now();

    beforeAll(async () => {
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/expense-tracker-test");
        }
    });

    afterAll(async () => {
        await UserModel.deleteMany({ email: { $regex: `.*-${timestamp}@example.com` } });
        await mongoose.connection.close();
    });

    describe("POST /api/v1/auth/register", () => {
        it("should register a new user successfully", async () => {
            const newUser = {
                email: `test-${timestamp}-1@example.com`,
                password: "password123",
                name: "Test User",
            };

            const response = await request(API_URL)
                .post("/api/v1/auth/register")
                .send(newUser)
                .expect(201);

            expect(response.body).toHaveProperty("token");
            expect(response.body).toHaveProperty("user");
            expect(response.body.user.email).toBe(newUser.email);
            expect(response.body.user.name).toBe(newUser.name);
            expect(response.body.user).not.toHaveProperty("password");
        });

        it("should fail with invalid email", async () => {
            const invalidUser = {
                email: "invalid-email",
                password: "password123",
                name: "Test User",
            };

            const response = await request(API_URL)
                .post("/api/v1/auth/register")
                .send(invalidUser)
                .expect(400);

            expect(response.body).toHaveProperty("error");
        });

        it("should fail with short password", async () => {
            const invalidUser = {
                email: `test-${timestamp}-2@example.com`,
                password: "123",
                name: "Test User",
            };

            const response = await request(API_URL)
                .post("/api/v1/auth/register")
                .send(invalidUser)
                .expect(400);

            expect(response.body).toHaveProperty("error");
        });

        it("should fail when user already exists", async () => {
            const user = {
                email: `test-${timestamp}-3@example.com`,
                password: "password123",
                name: "Test User",
            };

            await request(API_URL)
                .post("/api/v1/auth/register")
                .send(user)
                .expect(201);

            const response = await request(API_URL)
                .post("/api/v1/auth/register")
                .send(user)
                .expect(400);

            expect(response.body.error).toBe("User already exists");
        });
    });

    describe("POST /api/v1/auth/login", () => {
        const loginEmail = `login-${timestamp}@example.com`;

        beforeEach(async () => {
            try {
                await request(API_URL)
                    .post("/api/v1/auth/register")
                    .send({
                        email: loginEmail,
                        password: "password123",
                        name: "Login User",
                    });
            } catch (error) {
            }
        });

        it("should login successfully with valid credentials", async () => {
            const response = await request(API_URL)
                .post("/api/v1/auth/login")
                .send({
                    email: loginEmail,
                    password: "password123",
                })
                .expect(200);

            expect(response.body).toHaveProperty("token");
            expect(response.body).toHaveProperty("user");
            expect(response.body.user.email).toBe(loginEmail);
        });

        it("should fail with invalid email", async () => {
            const response = await request(API_URL)
                .post("/api/v1/auth/login")
                .send({
                    email: `wrong-${timestamp}@example.com`,
                    password: "password123",
                })
                .expect(401);

            expect(response.body.error).toBe("Invalid credentials");
        });

        it("should fail with invalid password", async () => {
            const response = await request(API_URL)
                .post("/api/v1/auth/login")
                .send({
                    email: loginEmail,
                    password: "wrongpassword",
                })
                .expect(401);

            expect(response.body.error).toBe("Invalid credentials");
        });

        it("should fail with missing fields", async () => {
            const response = await request(API_URL)
                .post("/api/v1/auth/login")
                .send({
                    email: loginEmail,
                })
                .expect(400);

            expect(response.body).toHaveProperty("error");
        });
    });
});
