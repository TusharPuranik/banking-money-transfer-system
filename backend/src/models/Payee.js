import mongoose from "mongoose";

const payeeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    nickname: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50
    },

    accountHolderName: {
      type: String,
      required: true,
      trim: true
    },

    accountNumber: {
      type: String,
      required: true,
      match: [/^\d{12}$/, "Account number must be 12 digits"]
    },

    ifscCode: {
      type: String,
      required: true,
      uppercase: true,
      match: [/^[A-Z]{4}0[A-Z0-9]{6}$/, "Invalid IFSC code"]
    },

    bankName: {
      type: String,
      required: true
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Compound index to prevent duplicate payees for same user
payeeSchema.index({ user: 1, accountNumber: 1 }, { unique: true });

const Payee = mongoose.model("Payee", payeeSchema);

export default Payee;
