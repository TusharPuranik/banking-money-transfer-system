import Payee from "../models/Payee.js";

/**
 * Add a new payee
 */
export const addPayee = async (req, res, next) => {
  try {
    const { nickname, accountHolderName, accountNumber, ifscCode, bankName } = req.body;

    // Check if payee already exists for this user
    const existingPayee = await Payee.findOne({
      user: req.user._id,
      accountNumber
    });

    if (existingPayee) {
      return res.status(400).json({
        success: false,
        message: "Payee with this account number already exists"
      });
    }

    // Create payee
    const payee = new Payee({
      user: req.user._id,
      nickname,
      accountHolderName,
      accountNumber,
      ifscCode,
      bankName
    });

    await payee.save();

    res.status(201).json({
      success: true,
      message: "Payee added successfully",
      data: payee
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all payees for current user
 */
export const getMyPayees = async (req, res, next) => {
  try {
    const payees = await Payee.find({ user: req.user._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: payees
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a payee
 */
export const deletePayee = async (req, res, next) => {
  try {
    const { payeeId } = req.params;

    const payee = await Payee.findOneAndDelete({
      _id: payeeId,
      user: req.user._id // Ensure user can only delete their own payees
    });

    if (!payee) {
      return res.status(404).json({
        success: false,
        message: "Payee not found"
      });
    }

    res.json({
      success: true,
      message: "Payee deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Verify if account number exists in user's payees
 */
export const verifyPayeeExists = async (req, res, next) => {
  try {
    const { accountNumber } = req.params;

    const payee = await Payee.findOne({
      user: req.user._id,
      accountNumber
    });

    if (!payee) {
      return res.status(404).json({
        success: false,
        message: "This account is not in your payee list"
      });
    }

    res.json({
      success: true,
      data: payee
    });
  } catch (error) {
    next(error);
  }
};
