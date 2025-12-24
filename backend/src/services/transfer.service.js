import mongoose from "mongoose";
import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";
import Payee from "../models/Payee.js";
import User from "../models/User.js";

/**
 * Transfers money atomically between two accounts with authentication and payee verification.
 * All balance changes and transaction records are handled
 * inside a MongoDB transaction (session).
 */
export const transferMoney = async ({
  userId,
  toAccountNumber,
  amount,
  transactionPin,
  currency = "INR"
}) => {
  // ----------------------------
  // 1. Basic input validation
  // ----------------------------
  if (!userId) {
    throw new Error("User authentication required");
  }

  if (!toAccountNumber) {
    throw new Error("Receiver account number is required");
  }

  if (!transactionPin) {
    throw new Error("Transaction PIN is required for verification");
  }

  if (!Number.isInteger(amount) || amount <= 0) {
    throw new Error("Transfer amount must be a positive integer");
  }

  // ----------------------------
  // 2. Verify transaction PIN
  // ----------------------------
  const user = await User.findById(userId).select("+transactionPin");
  if (!user) {
    throw new Error("User not found");
  }

  const isPinValid = await user.compareTransactionPin(transactionPin);
  if (!isPinValid) {
    throw new Error("Invalid transaction PIN");
  }

  // ----------------------------
  // 3. Verify payee relationship
  // ----------------------------
  const payee = await Payee.findOne({
    user: userId,
    accountNumber: toAccountNumber
  });

  if (!payee) {
    throw new Error("This account is not in your payee list. Please add payee first.");
  }

  // ----------------------------
  // 4. Start DB transaction
  // ----------------------------
  const session = await mongoose.startSession();
  let transactionDoc = null;

  try {
    session.startTransaction();

    // ----------------------------
    // 5. Fetch accounts (inside session)
    // ----------------------------
    const sender = await Account.findOne({ user: userId }).session(session);
    const receiver = await Account.findOne({ accountNumber: toAccountNumber }).session(session);

    if (!sender || !receiver) {
      throw new Error("One or both accounts not found");
    }

    if (sender._id.equals(receiver._id)) {
      throw new Error("Cannot transfer money to your own account");
    }

    if (!sender.isActive || !receiver.isActive) {
      throw new Error("One or both accounts are inactive");
    }

    if (sender.currency !== currency || receiver.currency !== currency) {
      throw new Error("Currency mismatch between accounts");
    }

    // ----------------------------
    // 6. Balance check
    // ----------------------------
    if (sender.balance < amount) {
      throw new Error("Insufficient balance");
    }

    // ----------------------------
    // 7. Create PENDING transaction
    // ----------------------------
    const created = await Transaction.create(
      [
        {
          fromAccount: sender._id,
          toAccount: receiver._id,
          amount,
          currency,
          type: "TRANSFER",
          status: "PENDING"
        }
      ],
      { session }
    );

    transactionDoc = created[0];

    // ----------------------------
    // 8. Apply balance updates
    // ----------------------------
    sender.balance -= amount;
    receiver.balance += amount;

    await sender.save({ session });
    await receiver.save({ session });

    // ----------------------------
    // 9. Mark transaction SUCCESS
    // ----------------------------
    transactionDoc.status = "SUCCESS";
    await transactionDoc.save({ session });

    // ----------------------------
    // 10. Commit transaction
    // ----------------------------
    await session.commitTransaction();
    session.endSession();

    // ----------------------------
    // 9. Return deterministic result
    // ----------------------------
    return {
      transactionId: transactionDoc._id,
      fromAccount: sender._id,
      toAccount: receiver._id,
      amount,
      currency,
      status: "SUCCESS"
    };
  } catch (error) {
    // ----------------------------
    // Rollback DB changes
    // ----------------------------
    await session.abortTransaction();
    session.endSession();

    // ----------------------------
    // Mark transaction FAILED (if created)
    // ----------------------------
    if (transactionDoc) {
      await Transaction.updateOne(
        { _id: transactionDoc._id },
        {
          status: "FAILED",
          metadata: { reason: error.message }
        }
      );
    }

    // Let controller decide HTTP response
    throw error;
  }
};
