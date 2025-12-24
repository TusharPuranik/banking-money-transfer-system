import { transferMoney } from "../services/transfer.service.js";
import Transaction from "../models/Transaction.js";
import Account from "../models/Account.js";

/**
 * Execute money transfer between authenticated user and payee
 */
export const executeTransfer = async (req, res, next) => {
  try {
    const { toAccountNumber, amount, transactionPin, currency } = req.body;

    // Validate required fields
    if (!toAccountNumber) {
      return res.status(400).json({
        success: false,
        message: "Receiver account number is required"
      });
    }

    if (!transactionPin) {
      return res.status(400).json({
        success: false,
        message: "Transaction PIN is required"
      });
    }

    if (!amount || !Number.isInteger(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Amount must be a positive integer"
      });
    }

    // Execute transfer via service layer
    const result = await transferMoney({
      userId: req.user._id,
      toAccountNumber,
      amount,
      transactionPin,
      currency: currency || "INR"
    });

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    // Business logic errors
    if (
      error.message.includes("Insufficient balance") ||
      error.message.includes("not found") ||
      error.message.includes("inactive") ||
      error.message.includes("own account") ||
      error.message.includes("Currency mismatch") ||
      error.message.includes("Invalid transaction PIN") ||
      error.message.includes("payee list")
    ) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    next(error);
  }
};

/**
 * Get transaction history for authenticated user only
 * Supports pagination and sorting
 */
export const getTransactionHistory = async (req, res, next) => {
  try {
    const {
      status,
      page = 1,
      limit = 20,
      sortBy = "createdAt",
      order = "desc"
    } = req.query;

    // Get user's account
    const userAccount = await Account.findOne({ user: req.user._id });

    if (!userAccount) {
      return res.status(404).json({
        success: false,
        message: "Account not found"
      });
    }

    // Build filter query - only transactions where user is sender or receiver
    const filter = {
      $or: [{ fromAccount: userAccount._id }, { toAccount: userAccount._id }]
    };

    if (status) {
      filter.status = status.toUpperCase();
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOrder = order === "asc" ? 1 : -1;

    // Fetch transactions with pagination
    const transactions = await Transaction.find(filter)
      .populate({
        path: "fromAccount",
        select: "accountNumber balance currency",
        populate: { path: "user", select: "name" }
      })
      .populate({
        path: "toAccount",
        select: "accountNumber balance currency",
        populate: { path: "user", select: "name" }
      })
      .sort({ [sortBy]: sortOrder })
      .limit(parseInt(limit))
      .skip(skip);

    // Get total count for pagination metadata
    const total = await Transaction.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: transactions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single transaction by ID
 */
export const getTransactionById = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate("fromAccount", "name balance currency")
      .populate("toAccount", "name balance currency");

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found"
      });
    }

    res.status(200).json({
      success: true,
      data: transaction
    });
  } catch (error) {
    next(error);
  }
};
