import mongoose from "mongoose";

const accountSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true // One account per user
    },

    accountNumber: {
      type: String,
      required: true,
      unique: true
    },

    balance: {
      type: Number,
      required: true,
      min: 0,
      default: 0
    },

    currency: {
      type: String,
      required: true,
      default: "INR",
      uppercase: true,
      minlength: 3,
      maxlength: 3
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

const Account = mongoose.model("Account", accountSchema);

export default Account;
