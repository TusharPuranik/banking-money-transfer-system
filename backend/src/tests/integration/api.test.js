import request from "supertest";
import mongoose from "mongoose";
import app from "../../app.js";
import Account from "../../models/Account.js";
import Transaction from "../../models/Transaction.js";

describe("API Integration Tests", () => {
  beforeAll(async () => {
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/banking-test"
    );
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await Account.deleteMany({});
    await Transaction.deleteMany({});
  });

  describe("Account API", () => {
    describe("POST /api/accounts", () => {
      test("should create a new account", async () => {
        const response = await request(app)
          .post("/api/accounts")
          .send({
            name: "Test User",
            initialBalance: 1000,
            currency: "INR"
          });

        expect(response.status).toBe(201);
        expect(response.body.name).toBe("Test User");
        expect(response.body.balance).toBe(1000);
        expect(response.body._id).toBeTruthy();
      });

      test("should reject account without name", async () => {
        const response = await request(app)
          .post("/api/accounts")
          .send({
            initialBalance: 1000,
            currency: "INR"
          });

        expect(response.status).toBe(400);
      });

      test("should reject negative initial balance", async () => {
        const response = await request(app)
          .post("/api/accounts")
          .send({
            name: "Test User",
            initialBalance: -100,
            currency: "INR"
          });

        expect(response.status).toBe(400);
      });
    });

    describe("GET /api/accounts", () => {
      test("should return all accounts", async () => {
        await Account.create([
          { name: "Alice", balance: 1000, currency: "INR" },
          { name: "Bob", balance: 2000, currency: "INR" }
        ]);

        const response = await request(app).get("/api/accounts");

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(2);
      });

      test("should return empty array when no accounts", async () => {
        const response = await request(app).get("/api/accounts");

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(0);
      });
    });

    describe("GET /api/accounts/:id", () => {
      test("should return account by ID", async () => {
        const account = await Account.create({
          name: "Charlie",
          balance: 1500,
          currency: "INR"
        });

        const response = await request(app).get(`/api/accounts/${account._id}`);

        expect(response.status).toBe(200);
        expect(response.body.name).toBe("Charlie");
        expect(response.body.balance).toBe(1500);
      });

      test("should return 404 for non-existent account", async () => {
        const fakeId = new mongoose.Types.ObjectId();
        const response = await request(app).get(`/api/accounts/${fakeId}`);

        expect(response.status).toBe(404);
      });

      test("should return 400 for invalid ID format", async () => {
        const response = await request(app).get("/api/accounts/invalid-id");

        expect(response.status).toBe(400);
      });
    });
  });

  describe("Transaction API", () => {
    describe("POST /api/transactions/transfer", () => {
      test("should successfully transfer money", async () => {
        const sender = await Account.create({
          name: "David",
          balance: 1000,
          currency: "INR"
        });

        const receiver = await Account.create({
          name: "Emma",
          balance: 500,
          currency: "INR"
        });

        const response = await request(app)
          .post("/api/transactions/transfer")
          .send({
            fromAccountId: sender._id.toString(),
            toAccountId: receiver._id.toString(),
            amount: 300,
            currency: "INR"
          });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.status).toBe("SUCCESS");
        expect(response.body.data.amount).toBe(300);

        // Verify balances
        const updatedSender = await Account.findById(sender._id);
        const updatedReceiver = await Account.findById(receiver._id);
        expect(updatedSender.balance).toBe(700);
        expect(updatedReceiver.balance).toBe(800);
      });

      test("should reject transfer with insufficient balance", async () => {
        const sender = await Account.create({
          name: "Frank",
          balance: 100,
          currency: "INR"
        });

        const receiver = await Account.create({
          name: "Grace",
          balance: 500,
          currency: "INR"
        });

        const response = await request(app)
          .post("/api/transactions/transfer")
          .send({
            fromAccountId: sender._id.toString(),
            toAccountId: receiver._id.toString(),
            amount: 200,
            currency: "INR"
          });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toContain("Insufficient balance");
      });

      test("should reject transfer to same account", async () => {
        const account = await Account.create({
          name: "Henry",
          balance: 1000,
          currency: "INR"
        });

        const response = await request(app)
          .post("/api/transactions/transfer")
          .send({
            fromAccountId: account._id.toString(),
            toAccountId: account._id.toString(),
            amount: 100,
            currency: "INR"
          });

        expect(response.status).toBe(400);
      });

      test("should reject transfer without required fields", async () => {
        const response = await request(app)
          .post("/api/transactions/transfer")
          .send({
            amount: 100
          });

        expect(response.status).toBe(400);
      });
    });

    describe("GET /api/transactions", () => {
      test("should return transaction history", async () => {
        const sender = await Account.create({
          name: "Iris",
          balance: 1000,
          currency: "INR"
        });

        const receiver = await Account.create({
          name: "Jack",
          balance: 500,
          currency: "INR"
        });

        await Transaction.create({
          fromAccount: sender._id,
          toAccount: receiver._id,
          amount: 100,
          currency: "INR",
          type: "TRANSFER",
          status: "SUCCESS"
        });

        const response = await request(app).get("/api/transactions");

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveLength(1);
        expect(response.body.pagination).toBeTruthy();
      });

      test("should filter transactions by account", async () => {
        const account1 = await Account.create({
          name: "Kate",
          balance: 1000,
          currency: "INR"
        });

        const account2 = await Account.create({
          name: "Leo",
          balance: 500,
          currency: "INR"
        });

        const account3 = await Account.create({
          name: "Mike",
          balance: 700,
          currency: "INR"
        });

        await Transaction.create([
          {
            fromAccount: account1._id,
            toAccount: account2._id,
            amount: 100,
            currency: "INR",
            type: "TRANSFER",
            status: "SUCCESS"
          },
          {
            fromAccount: account2._id,
            toAccount: account3._id,
            amount: 50,
            currency: "INR",
            type: "TRANSFER",
            status: "SUCCESS"
          }
        ]);

        const response = await request(app)
          .get("/api/transactions")
          .query({ accountId: account2._id.toString() });

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(2);
      });

      test("should filter transactions by status", async () => {
        const sender = await Account.create({
          name: "Nina",
          balance: 1000,
          currency: "INR"
        });

        const receiver = await Account.create({
          name: "Oscar",
          balance: 500,
          currency: "INR"
        });

        await Transaction.create([
          {
            fromAccount: sender._id,
            toAccount: receiver._id,
            amount: 100,
            currency: "INR",
            type: "TRANSFER",
            status: "SUCCESS"
          },
          {
            fromAccount: sender._id,
            toAccount: receiver._id,
            amount: 200,
            currency: "INR",
            type: "TRANSFER",
            status: "FAILED"
          }
        ]);

        const response = await request(app)
          .get("/api/transactions")
          .query({ status: "SUCCESS" });

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(1);
        expect(response.body.data[0].status).toBe("SUCCESS");
      });

      test("should paginate results", async () => {
        const sender = await Account.create({
          name: "Paula",
          balance: 10000,
          currency: "INR"
        });

        const receiver = await Account.create({
          name: "Quinn",
          balance: 500,
          currency: "INR"
        });

        // Create 25 transactions
        const transactions = Array.from({ length: 25 }, (_, i) => ({
          fromAccount: sender._id,
          toAccount: receiver._id,
          amount: 10,
          currency: "INR",
          type: "TRANSFER",
          status: "SUCCESS"
        }));

        await Transaction.create(transactions);

        const response = await request(app)
          .get("/api/transactions")
          .query({ page: 1, limit: 10 });

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(10);
        expect(response.body.pagination.totalPages).toBe(3);
      });
    });

    describe("GET /api/transactions/:id", () => {
      test("should return transaction by ID", async () => {
        const sender = await Account.create({
          name: "Rachel",
          balance: 1000,
          currency: "INR"
        });

        const receiver = await Account.create({
          name: "Sam",
          balance: 500,
          currency: "INR"
        });

        const transaction = await Transaction.create({
          fromAccount: sender._id,
          toAccount: receiver._id,
          amount: 150,
          currency: "INR",
          type: "TRANSFER",
          status: "SUCCESS"
        });

        const response = await request(app).get(
          `/api/transactions/${transaction._id}`
        );

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.amount).toBe(150);
      });

      test("should return 404 for non-existent transaction", async () => {
        const fakeId = new mongoose.Types.ObjectId();
        const response = await request(app).get(`/api/transactions/${fakeId}`);

        expect(response.status).toBe(404);
      });
    });
  });

  describe("Health Check", () => {
    test("should return health status", async () => {
      const response = await request(app).get("/health");

      expect(response.status).toBe(200);
      expect(response.body.status).toBe("ok");
    });
  });

  describe("404 Handler", () => {
    test("should return 404 for unknown routes", async () => {
      const response = await request(app).get("/api/unknown");

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});
