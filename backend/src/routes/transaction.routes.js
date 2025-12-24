import express from "express";
import {
  executeTransfer,
  getTransactionHistory,
  getTransactionById
} from "../controllers/transaction.controller.js";
import {
  validateRequest,
  validateObjectId
} from "../middlewares/validate.middleware.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

// All transaction routes require authentication
router.use(authenticate);

// Transfer validation schema
const transferSchema = {
  toAccountNumber: {
    type: "string",
    required: true,
    pattern: /^[0-9]{12}$/,
    errorMessage: "Valid 12-digit account number is required"
  },
  amount: {
    type: "number",
    required: true,
    min: 1,
    errorMessage: "Amount must be a positive number"
  },
  transactionPin: {
    type: "string",
    required: true,
    pattern: /^[0-9]{4}$/,
    errorMessage: "Valid 4-digit transaction PIN is required"
  },
  currency: {
    type: "string",
    required: false
  }
};

router.post("/transfer", validateRequest(transferSchema), executeTransfer);
router.get("/", getTransactionHistory);
router.get("/:id", validateObjectId("id"), getTransactionById);

export default router;
