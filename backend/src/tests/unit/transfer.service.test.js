import mongoose from "mongoose";
import { transferMoney } from "../../services/transfer.service.js";
import Account from "../../models/Account.js";
import Transaction from "../../models/Transaction.js";

describe("Transfer Service - Unit Tests", () => {
  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/banking-test"
    );
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Clean database before each test
    await Account.deleteMany({});
    await Transaction.deleteMany({});
  });

  describe("Successful Transfers", () => {
    test("should successfully transfer money between accounts", async () => {
      // Create test accounts
      const sender = await Account.create({
        name: "Alice",
        balance: 1000,
        currency: "INR"
      });

      const receiver = await Account.create({
        name: "Bob",
        balance: 500,
        currency: "INR"
      });

      // Execute transfer
      const result = await transferMoney({
        fromAccountId: sender._id.toString(),
        toAccountId: receiver._id.toString(),
        amount: 300,
        currency: "INR"
      });

      // Verify result
      expect(result.status).toBe("SUCCESS");
      expect(result.amount).toBe(300);

      // Verify balances updated
      const updatedSender = await Account.findById(sender._id);
      const updatedReceiver = await Account.findById(receiver._id);

      expect(updatedSender.balance).toBe(700);
      expect(updatedReceiver.balance).toBe(800);

      // Verify transaction created
      const transaction = await Transaction.findById(result.transactionId);
      expect(transaction.status).toBe("SUCCESS");
      expect(transaction.amount).toBe(300);
    });

    test("should handle exact balance transfer", async () => {
      const sender = await Account.create({
        name: "Charlie",
        balance: 1000,
        currency: "INR"
      });

      const receiver = await Account.create({
        name: "David",
        balance: 0,
        currency: "INR"
      });

      await transferMoney({
        fromAccountId: sender._id.toString(),
        toAccountId: receiver._id.toString(),
        amount: 1000,
        currency: "INR"
      });

      const updatedSender = await Account.findById(sender._id);
      const updatedReceiver = await Account.findById(receiver._id);

      expect(updatedSender.balance).toBe(0);
      expect(updatedReceiver.balance).toBe(1000);
    });
  });

  describe("Validation Errors", () => {
    test("should reject transfer with missing account IDs", async () => {
      await expect(
        transferMoney({
          fromAccountId: "",
          toAccountId: "",
          amount: 100,
          currency: "INR"
        })
      ).rejects.toThrow("Both sender and receiver accounts are required");
    });

    test("should reject transfer to same account", async () => {
      const account = await Account.create({
        name: "Eve",
        balance: 1000,
        currency: "INR"
      });

      await expect(
        transferMoney({
          fromAccountId: account._id.toString(),
          toAccountId: account._id.toString(),
          amount: 100,
          currency: "INR"
        })
      ).rejects.toThrow("Cannot transfer money to the same account");
    });

    test("should reject negative amount", async () => {
      await expect(
        transferMoney({
          fromAccountId: "123",
          toAccountId: "456",
          amount: -100,
          currency: "INR"
        })
      ).rejects.toThrow("Transfer amount must be a positive integer");
    });

    test("should reject zero amount", async () => {
      await expect(
        transferMoney({
          fromAccountId: "123",
          toAccountId: "456",
          amount: 0,
          currency: "INR"
        })
      ).rejects.toThrow("Transfer amount must be a positive integer");
    });

    test("should reject non-integer amount", async () => {
      await expect(
        transferMoney({
          fromAccountId: "123",
          toAccountId: "456",
          amount: 100.5,
          currency: "INR"
        })
      ).rejects.toThrow("Transfer amount must be a positive integer");
    });
  });

  describe("Business Logic Errors", () => {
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

      await expect(
        transferMoney({
          fromAccountId: sender._id.toString(),
          toAccountId: receiver._id.toString(),
          amount: 200,
          currency: "INR"
        })
      ).rejects.toThrow("Insufficient balance");

      // Verify balances unchanged
      const unchangedSender = await Account.findById(sender._id);
      const unchangedReceiver = await Account.findById(receiver._id);

      expect(unchangedSender.balance).toBe(100);
      expect(unchangedReceiver.balance).toBe(500);
    });

    test("should reject transfer with non-existent account", async () => {
      const sender = await Account.create({
        name: "Henry",
        balance: 1000,
        currency: "INR"
      });

      const fakeId = new mongoose.Types.ObjectId();

      await expect(
        transferMoney({
          fromAccountId: sender._id.toString(),
          toAccountId: fakeId.toString(),
          amount: 100,
          currency: "INR"
        })
      ).rejects.toThrow("One or both accounts not found");
    });

    test("should reject transfer with inactive account", async () => {
      const sender = await Account.create({
        name: "Iris",
        balance: 1000,
        currency: "INR",
        isActive: false
      });

      const receiver = await Account.create({
        name: "Jack",
        balance: 500,
        currency: "INR"
      });

      await expect(
        transferMoney({
          fromAccountId: sender._id.toString(),
          toAccountId: receiver._id.toString(),
          amount: 100,
          currency: "INR"
        })
      ).rejects.toThrow("One or both accounts are inactive");
    });

    test("should reject transfer with currency mismatch", async () => {
      const sender = await Account.create({
        name: "Kate",
        balance: 1000,
        currency: "USD"
      });

      const receiver = await Account.create({
        name: "Leo",
        balance: 500,
        currency: "INR"
      });

      await expect(
        transferMoney({
          fromAccountId: sender._id.toString(),
          toAccountId: receiver._id.toString(),
          amount: 100,
          currency: "INR"
        })
      ).rejects.toThrow("Currency mismatch between accounts");
    });
  });

  describe("Transaction Integrity", () => {
    test("should create FAILED transaction on error", async () => {
      const sender = await Account.create({
        name: "Mike",
        balance: 50,
        currency: "INR"
      });

      const receiver = await Account.create({
        name: "Nina",
        balance: 500,
        currency: "INR"
      });

      try {
        await transferMoney({
          fromAccountId: sender._id.toString(),
          toAccountId: receiver._id.toString(),
          amount: 100,
          currency: "INR"
        });
      } catch (error) {
        // Expected to fail
      }

      // Check for FAILED transaction
      const failedTransaction = await Transaction.findOne({
        fromAccount: sender._id,
        status: "FAILED"
      });

      expect(failedTransaction).toBeTruthy();
      expect(failedTransaction.metadata.reason).toContain("Insufficient balance");
    });

    test("should maintain atomicity - no partial updates", async () => {
      const sender = await Account.create({
        name: "Oscar",
        balance: 50,
        currency: "INR"
      });

      const receiver = await Account.create({
        name: "Paula",
        balance: 500,
        currency: "INR"
      });

      const initialSenderBalance = sender.balance;
      const initialReceiverBalance = receiver.balance;

      try {
        await transferMoney({
          fromAccountId: sender._id.toString(),
          toAccountId: receiver._id.toString(),
          amount: 100,
          currency: "INR"
        });
      } catch (error) {
        // Expected to fail
      }

      // Verify NO changes to balances
      const finalSender = await Account.findById(sender._id);
      const finalReceiver = await Account.findById(receiver._id);

      expect(finalSender.balance).toBe(initialSenderBalance);
      expect(finalReceiver.balance).toBe(initialReceiverBalance);
    });
  });
});
