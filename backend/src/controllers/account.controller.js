import Account from "../models/Account.js";

/**
 * Create a new bank account
 */
export const createAccount = async (req, res, next) => {
  try {
    const { name, initialBalance, currency } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Account name is required" });
    }

    if (!Number.isInteger(initialBalance) || initialBalance < 0) {
      return res.status(400).json({
        message: "Initial balance must be a non-negative integer"
      });
    }

    const account = await Account.create({
      name,
      balance: initialBalance,
      currency
    });

    res.status(201).json(account);
  } catch (error) {
    next(error);
  }
};

/**
 * Get all accounts
 */
export const getAllAccounts = async (req, res, next) => {
  try {
    const accounts = await Account.find().sort({ createdAt: -1 });
    res.status(200).json(accounts);
  } catch (error) {
    next(error);
  }
};

/**
 * Get account by ID
 */
export const getAccountById = async (req, res, next) => {
  try {
    const account = await Account.findById(req.params.id);

    if (!account) {
      return res.status(404).json({ message: "Account not found" });
    }

    res.status(200).json(account);
  } catch (error) {
    next(error);
  }
};
