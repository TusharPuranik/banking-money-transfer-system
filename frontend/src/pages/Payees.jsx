import { useState, useEffect } from "react";
import api from "../api/client";
import "./Payees.css";

const Payees = () => {
  const [payees, setPayees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    nickname: "",
    accountHolderName: "",
    accountNumber: "",
    ifscCode: "",
    bankName: ""
  });

  useEffect(() => {
    fetchPayees();
  }, []);

  const fetchPayees = async () => {
    try {
      setLoading(true);
      const response = await api.get("/payees");
      setPayees(response.data.data);
    } catch (error) {
      console.error("Failed to fetch payees:", error);
      setError("Failed to load payees");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await api.post("/payees", {
        ...formData,
        ifscCode: formData.ifscCode.toUpperCase()
      });

      setFormData({
        nickname: "",
        accountHolderName: "",
        accountNumber: "",
        ifscCode: "",
        bankName: ""
      });
      setShowForm(false);
      fetchPayees();
    } catch (error) {
      setError(error.response?.data?.message || "Failed to add payee");
    }
  };

  const handleDelete = async (payeeId) => {
    if (!window.confirm("Are you sure you want to delete this payee?")) {
      return;
    }

    try {
      await api.delete(`/payees/${payeeId}`);
      fetchPayees();
    } catch (error) {
      setError(error.response?.data?.message || "Failed to delete payee");
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <p>Loading payees...</p>
      </div>
    );
  }

  return (
    <div className="payees-page">
      <div className="page-header">
        <h2>Manage Payees</h2>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
          {showForm ? "Cancel" : "+ Add Payee"}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {showForm && (
        <div className="form-card">
          <h3>Add New Payee</h3>
          <form onSubmit={handleSubmit} className="payee-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="nickname">Nickname*</label>
                <input
                  type="text"
                  id="nickname"
                  name="nickname"
                  value={formData.nickname}
                  onChange={handleChange}
                  required
                  minLength={2}
                  placeholder="e.g., John's Account"
                />
              </div>
              <div className="form-group">
                <label htmlFor="accountHolderName">Account Holder Name*</label>
                <input
                  type="text"
                  id="accountHolderName"
                  name="accountHolderName"
                  value={formData.accountHolderName}
                  onChange={handleChange}
                  required
                  minLength={2}
                  placeholder="e.g., John Doe"
                />
              </div>
            </div>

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

            <div className="form-group">
              <label htmlFor="bankName">Bank Name*</label>
              <input
                type="text"
                id="bankName"
                name="bankName"
                value={formData.bankName}
                onChange={handleChange}
                required
                placeholder="e.g., State Bank of India"
              />
            </div>

            <button type="submit" className="btn btn-primary">
              Add Payee
            </button>
          </form>
        </div>
      )}

      <div className="payees-grid">
        {payees.length === 0 ? (
          <p className="empty-state">
            No payees found. Add a payee to start transferring money.
          </p>
        ) : (
          payees.map((payee) => (
            <div key={payee._id} className="payee-card">
              <div className="payee-header">
                <h3>{payee.nickname}</h3>
                <button
                  onClick={() => handleDelete(payee._id)}
                  className="btn-delete"
                  title="Delete payee"
                >
                  🗑️
                </button>
              </div>
              <div className="payee-details">
                <div className="detail-row">
                  <span className="label">Account Holder:</span>
                  <span className="value">{payee.accountHolderName}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Account Number:</span>
                  <span className="value account-number">{payee.accountNumber}</span>
                </div>
                <div className="detail-row">
                  <span className="label">IFSC Code:</span>
                  <span className="value">{payee.ifscCode}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Bank:</span>
                  <span className="value">{payee.bankName}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Payees;
