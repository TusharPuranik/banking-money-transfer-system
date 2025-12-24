import express from "express";
import {
  createAccount,
  getAllAccounts,
  getAccountById
} from "../controllers/account.controller.js";
import {
  validateAccountCreation,
  validateObjectId
} from "../middlewares/validate.middleware.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

// All account routes require authentication
router.use(authenticate);

router.post("/", validateAccountCreation, createAccount);
router.get("/", getAllAccounts);
router.get("/:id", validateObjectId("id"), getAccountById);

export default router;
