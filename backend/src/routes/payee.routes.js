import express from "express";
import { addPayee, getMyPayees, deletePayee, verifyPayeeExists } from "../controllers/payee.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validateRequest } from "../middlewares/validate.middleware.js";

const router = express.Router();

// All payee routes require authentication
router.use(authenticate);

// Validation schema
const addPayeeSchema = {
  nickname: {
    type: "string",
    required: true,
    minLength: 2,
    errorMessage: "Nickname is required (minimum 2 characters)"
  },
  accountHolderName: {
    type: "string",
    required: true,
    minLength: 2,
    errorMessage: "Account holder name is required"
  },
  accountNumber: {
    type: "string",
    required: true,
    pattern: /^[0-9]{12}$/,
    errorMessage: "Account number must be exactly 12 digits"
  },
  ifscCode: {
    type: "string",
    required: true,
    pattern: /^[A-Z]{4}0[A-Z0-9]{6}$/,
    errorMessage: "Valid IFSC code is required (e.g., SBIN0001234)"
  },
  bankName: {
    type: "string",
    required: true,
    errorMessage: "Bank name is required"
  }
};

// Routes
router.post("/", validateRequest(addPayeeSchema), addPayee);
router.get("/", getMyPayees);
router.delete("/:payeeId", deletePayee);
router.get("/verify/:accountNumber", verifyPayeeExists);

export default router;
