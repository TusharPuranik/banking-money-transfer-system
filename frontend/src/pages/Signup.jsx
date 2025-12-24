import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

const Signup = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    name: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
    accountNumber: "",
    ifscCode: "",
    bankName: "",
    branch: "",
    transactionPin: "",
    initialBalance: "0"
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    if (formData.phone.length !== 10) {
      setError("Phone number must be 10 digits");
      setLoading(false);
      return;
    }

    if (formData.pincode.length !== 6) {
      setError("Pincode must be 6 digits");
      setLoading(false);
      return;
    }

    if (formData.accountNumber.length !== 12) {
      setError("Account number must be 12 digits");
      setLoading(false);
      return;
    }

    if (formData.transactionPin.length !== 4) {
      setError("Transaction PIN must be 4 digits");
      setLoading(false);
      return;
    }

    try {
      const userData = {
        email: formData.email,
        password: formData.password,
        name: formData.name,
        phone: formData.phone,
        address: {
          street: formData.street,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode
        },
        accountNumber: formData.accountNumber,
        ifscCode: formData.ifscCode.toUpperCase(),
        bankName: formData.bankName,
        branch: formData.branch,
        transactionPin: formData.transactionPin,
        initialBalance: parseInt(formData.initialBalance) || 0
      };

      await signup(userData);
      navigate("/dashboard");
    } catch (error) {
      setError(error.response?.data?.message || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card signup-card">
        <h1>Create Account</h1>
        <p className="auth-subtitle">Fill in your details to register</p>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form signup-form">
          <div className="form-section">
            <h3>Account Credentials</h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="email">Email Address*</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="john.doe@example.com"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="password">Password* (min 8 characters)</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={8}
                  placeholder="Enter password"
                />
              </div>
              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password*</label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  minLength={8}
                  placeholder="Re-enter password"
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Personal Information</h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="name">Full Name*</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  minLength={2}
                  placeholder="John Doe"
                />
              </div>
              <div className="form-group">
                <label htmlFor="phone">Phone Number* (10 digits)</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  pattern="[0-9]{10}"
                  placeholder="9876543210"
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Address</h3>
            <div className="form-group">
              <label htmlFor="street">Street Address*</label>
              <input
                type="text"
                id="street"
                name="street"
                value={formData.street}
                onChange={handleChange}
                required
                placeholder="123 Main Street"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="city">City*</label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  placeholder="Mumbai"
                />
              </div>
              <div className="form-group">
                <label htmlFor="state">State*</label>
                <input
                  type="text"
                  id="state"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                  placeholder="Maharashtra"
                />
              </div>
              <div className="form-group">
                <label htmlFor="pincode">Pincode* (6 digits)</label>
                <input
                  type="text"
                  id="pincode"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  required
                  pattern="[0-9]{6}"
                  placeholder="400001"
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Bank Details</h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="accountNumber">Account Number* (12 digits)</label>
                <input
                  type="text"
                  id="accountNumber"
                  name="accountNumber"
                  value={formData.accountNumber}
                  onChange={handleChange}
                  required
                  pattern="[0-9]{12}"
                  placeholder="123456789012"
                />
              </div>
              <div className="form-group">
                <label htmlFor="ifscCode">IFSC Code*</label>
                <input
                  type="text"
                  id="ifscCode"
                  name="ifscCode"
                  value={formData.ifscCode}
                  onChange={handleChange}
                  required
                  pattern="[A-Z]{4}0[A-Z0-9]{6}"
                  placeholder="SBIN0001234"
                  style={{ textTransform: "uppercase" }}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="bankName">Bank Name*</label>
                <input
                  type="text"
                  id="bankName"
                  name="bankName"
                  value={formData.bankName}
                  onChange={handleChange}
                  required
                  placeholder="State Bank of India"
                />
              </div>
              <div className="form-group">
                <label htmlFor="branch">Branch*</label>
                <input
                  type="text"
                  id="branch"
                  name="branch"
                  value={formData.branch}
                  onChange={handleChange}
                  required
                  placeholder="Mumbai Main Branch"
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Security</h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="transactionPin">Transaction PIN* (4 digits)</label>
                <input
                  type="password"
                  id="transactionPin"
                  name="transactionPin"
                  value={formData.transactionPin}
                  onChange={handleChange}
                  required
                  pattern="[0-9]{4}"
                  placeholder="1234"
                  maxLength={4}
                />
                <small>Required for approving transactions</small>
              </div>
              <div className="form-group">
                <label htmlFor="initialBalance">Initial Balance (₹)</label>
                <input
                  type="number"
                  id="initialBalance"
                  name="initialBalance"
                  value={formData.initialBalance}
                  onChange={handleChange}
                  min="0"
                  placeholder="0"
                />
              </div>
            </div>
          </div>

          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="auth-link">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
