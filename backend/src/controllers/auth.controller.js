import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Account from "../models/Account.js";
import mongoose from "mongoose";

/**
 * Generate JWT token
 */
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d"
  });
};

/**
 * Signup - Create new user with account
 */
export const signup = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const {
      email,
      password,
      name,
      phone,
      address,
      accountNumber,
      ifscCode,
      bankName,
      branch,
      transactionPin,
      initialBalance
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: "User with this email already exists"
      });
    }

    // Check if account number already exists
    const existingAccount = await User.findOne({ accountNumber });
    if (existingAccount) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: "Account number already exists"
      });
    }

    // Create user
    const user = new User({
      email,
      password,
      name,
      phone,
      address,
      accountNumber,
      ifscCode,
      bankName,
      branch,
      transactionPin
    });

    await user.save({ session });

    // Create account linked to user
    const account = new Account({
      user: user._id,
      accountNumber: user.accountNumber,
      balance: initialBalance || 0
    });

    await account.save({ session });

    await session.commitTransaction();

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        user: user.toJSON(),
        account: {
          accountNumber: account.accountNumber,
          balance: account.balance
        },
        token
      }
    });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};

/**
 * Login - Authenticate user
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email }).select("+password");

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    // Get account details
    const account = await Account.findOne({ user: user._id });

    // Generate token
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: "Login successful",
      data: {
        user: user.toJSON(),
        account: account ? {
          accountNumber: account.accountNumber,
          balance: account.balance
        } : null,
        token
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user profile
 */
export const getCurrentUser = async (req, res, next) => {
  try {
    const user = req.user; // Already attached by auth middleware

    // Get account details
    const account = await Account.findOne({ user: user._id });

    res.json({
      success: true,
      data: {
        user: user.toJSON(),
        account: account ? {
          accountNumber: account.accountNumber,
          balance: account.balance
        } : null
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Logout - Client-side token deletion
 */
export const logout = async (req, res) => {
  res.json({
    success: true,
    message: "Logged out successfully. Please delete token on client side."
  });
};

/**
 * Update user profile
 */
export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    const userId = req.user._id;

    // Validate input
    if (!name || name.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Name must be at least 2 characters long"
      });
    }

    if (phone && !/^\d{10}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Phone number must be 10 digits"
      });
    }

    // Check if phone number is already used by another user
    if (phone) {
      const existingUser = await User.findOne({ phone, _id: { $ne: userId } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "Phone number already in use"
        });
      }
    }

    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { name, phone },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: "Profile updated successfully",
      data: {
        user: updatedUser.toJSON()
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Change password
 */
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user._id;

    // Validate input
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required"
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters long"
      });
    }

    // Get user with password
    const user = await User.findById(userId).select("+password");

    // Verify current password
    const isPasswordValid = await user.comparePassword(currentPassword);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect"
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: "Password changed successfully"
    });
  } catch (error) {
    next(error);
  }
};
