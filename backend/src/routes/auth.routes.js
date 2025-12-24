import express from "express";
import { 
  signup, 
  login, 
  getCurrentUser, 
  logout,
  updateProfile,
  changePassword 
} from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validateRequest } from "../middlewares/validate.middleware.js";

const router = express.Router();

// Validation schemas
const signupSchema = {
  email: {
    type: "string",
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    errorMessage: "Valid email is required"
  },
  password: {
    type: "string",
    required: true,
    minLength: 8,
    errorMessage: "Password must be at least 8 characters"
  },
  name: {
    type: "string",
    required: true,
    minLength: 2,
    errorMessage: "Name is required (minimum 2 characters)"
  },
  phone: {
    type: "string",
    required: true,
    pattern: /^[0-9]{10}$/,
    errorMessage: "Valid 10-digit phone number is required"
  },
  "address.street": {
    type: "string",
    required: true,
    errorMessage: "Street address is required"
  },
  "address.city": {
    type: "string",
    required: true,
    errorMessage: "City is required"
  },
  "address.state": {
    type: "string",
    required: true,
    errorMessage: "State is required"
  },
  "address.pincode": {
    type: "string",
    required: true,
    pattern: /^[0-9]{6}$/,
    errorMessage: "Valid 6-digit pincode is required"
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
  },
  branch: {
    type: "string",
    required: true,
    errorMessage: "Branch name is required"
  },
  transactionPin: {
    type: "string",
    required: true,
    pattern: /^[0-9]{4}$/,
    errorMessage: "Transaction PIN must be exactly 4 digits"
  },
  initialBalance: {
    type: "number",
    required: false,
    min: 0,
    errorMessage: "Initial balance must be non-negative"
  }
};

const loginSchema = {
  email: {
    type: "string",
    required: true,
    errorMessage: "Email is required"
  },
  password: {
    type: "string",
    required: true,
    errorMessage: "Password is required"
  }
};

// Routes
router.post("/signup", validateRequest(signupSchema), signup);
router.post("/login", validateRequest(loginSchema), login);
router.get("/me", authenticate, getCurrentUser);
router.post("/logout", authenticate, logout);
router.put("/profile", authenticate, updateProfile);
router.put("/password", authenticate, changePassword);

export default router;
