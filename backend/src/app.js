import express from "express";
import cors from "cors";
import accountRoutes from "./routes/account.routes.js";
import transactionRoutes from "./routes/transaction.routes.js";
import authRoutes from "./routes/auth.routes.js";
import payeeRoutes from "./routes/payee.routes.js";
import { errorHandler, notFound } from "./middlewares/error.middleware.js";
import { sanitizeInput } from "./middlewares/validate.middleware.js";

const app = express();

// ---------- Global Middlewares ----------
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));
app.use(express.json());
app.use(sanitizeInput);

// ---------- Routes ----------
app.use("/api/auth", authRoutes);
app.use("/api/payees", payeeRoutes);
app.use("/api/accounts", accountRoutes);
app.use("/api/transactions", transactionRoutes);

// ---------- Health Check ----------
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    environment: process.env.NODE_ENV
  });
});

// ---------- Error Handling ----------
app.use(notFound);
app.use(errorHandler);

export default app;
