import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"]
    },

    password: {
      type: String,
      required: true,
      minlength: 6
    },

    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100
    },

    phone: {
      type: String,
      required: true,
      unique: true,
      match: [/^\d{10}$/, "Please provide a valid 10-digit phone number"]
    },

    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true, match: [/^\d{6}$/, "Invalid pincode"] }
    },

    accountNumber: {
      type: String,
      required: true,
      unique: true,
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
      required: true,
      default: "Digital Bank"
    },

    branch: {
      type: String,
      required: true
    },

    isActive: {
      type: Boolean,
      default: true
    },

    transactionPin: {
      type: String,
      required: true,
      minlength: 4,
      maxlength: 4
    }
  },
  {
    timestamps: true
  }
);

// Hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Hash transaction PIN before saving
userSchema.pre("save", async function () {
  if (!this.isModified("transactionPin")) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.transactionPin = await bcrypt.hash(this.transactionPin, salt);
});

// Method to compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to compare transaction PIN
userSchema.methods.compareTransactionPin = async function (candidatePin) {
  return await bcrypt.compare(candidatePin, this.transactionPin);
};

// Don't return password and transaction PIN in JSON
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  delete user.transactionPin;
  return user;
};

const User = mongoose.model("User", userSchema);

export default User;
