import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import "./Transfer.css";

function Transfer() {
  const navigate = useNavigate();
  const { account, refreshUser } = useAuth();
  const [payees, setPayees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [formData, setFormData] = useState({
    payeeId: "",
    amount: "",
    transactionPin: ""
  });

  useEffect(() => {
    fetchPayees();
  }, []);

  const fetchPayees = async () => {
    try {
      const response = await api.get("/payees");
      setPayees(response.data.data);
    } catch (err) {
      setError("Failed to load payees");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const selectedPayee = payees.find((p) => p._id === formData.payeeId);
      
      if (!selectedPayee) {
        throw new Error("Please select a payee");
      }

      // Execute transfer
      const response = await api.post("/transactions/transfer", {
        toAccountNumber: selectedPayee.accountNumber,
        amount: parseInt(formData.amount, 10),
        transactionPin: formData.transactionPin,
        currency: "INR"
      });

      setSuccess(`Transfer successful! ₹${formData.amount} sent to ${selectedPayee.nickname}`);
      setFormData({
        payeeId: "",
        amount: "",
        transactionPin: ""
      });

      // Refresh user data to update balance
      refreshUser();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Transfer failed");
    } finally {
      setLoading(false);
    }
  };

  const selectedPayee = payees.find((p) => p._id === formData.payeeId);

  if (payees.length === 0 && !loading) {
    return (
      <div className="transfer-empty">
        <div className="empty-state-card">
          <h2>No Payees Found</h2>
          <p>You need to add payees before you can transfer money.</p>
          <button onClick={() => navigate("/payees")} className="btn btn-primary">
            Add Payees
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="transfer">
      <div className="page-header">
        <h2>Transfer Money</h2>
      </div>

      {success && (
        <div className="alert alert-success">
          <span>✓</span> {success}
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          <span>✗</span> {error}
        </div>
      )}

      <div className="transfer-container">
        <div className="form-card">
          <h3>Transfer Details</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Select Payee</label>
              <select
                value={formData.payeeId}
                onChange={(e) =>
                  setFormData({ ...formData, payeeId: e.target.value })
                }
                required
              >
                <option value="">-- Select a payee --</option>
                {payees.map((payee) => (
                  <option key={payee._id} value={payee._id}>
                    {payee.nickname} - {payee.accountHolderName}
                  </option>
                ))}
              </select>
            </div>

            {selectedPayee && (
              <div className="payee-info">
                <h4>Payee Information</h4>
                <div className="info-row">
                  <span>Account Holder:</span>
                  <span>{selectedPayee.accountHolderName}</span>
                </div>
                <div className="info-row">
                  <span>Account Number:</span>
                  <span className="account-number">{selectedPayee.accountNumber}</span>
                </div>
                <div className="info-row">
                  <span>Bank:</span>
                  <span>{selectedPayee.bankName}</span>
                </div>
                <div className="info-row">
                  <span>IFSC Code:</span>
                  <span>{selectedPayee.ifscCode}</span>
                </div>
              </div>
            )}

            <div className="form-group">
              <label>Amount (₹)</label>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) =>
                  setFormData({ ...formData, amount: e.target.value })
                }
                required
                min="1"
                step="1"
                placeholder="Enter amount to transfer"
              />
              <small>Your balance: ₹{account?.balance?.toLocaleString("en-IN") || 0}</small>
            </div>

            <div className="form-group">
              <label>Transaction PIN (4 digits)</label>
              <input
                type="password"
                value={formData.transactionPin}
                onChange={(e) =>
                  setFormData({ ...formData, transactionPin: e.target.value })
                }
                required
                pattern="[0-9]{4}"
                maxLength="4"
                placeholder="Enter your 4-digit PIN"
              />
              <small>Enter your transaction PIN to authorize this transfer</small>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Processing..." : "Transfer Money"}
            </button>
          </form>
        </div>

        <div className="transfer-summary">
          <h3>Transaction Summary</h3>
          <div className="summary-content">
            <div className="summary-row">
              <span>From Account:</span>
              <span className="account-number">{account?.accountNumber || "N/A"}</span>
            </div>
            <div className="summary-row">
              <span>Available Balance:</span>
              <span className="balance">₹{account?.balance?.toLocaleString("en-IN") || 0}</span>
            </div>
            {selectedPayee && (
              <>
                <div className="summary-divider"></div>
                <div className="summary-row">
                  <span>To:</span>
                  <span className="payee-name">{selectedPayee.nickname}</span>
                </div>
                {formData.amount && (
                  <>
                    <div className="summary-row">
                      <span>Transfer Amount:</span>
                      <span className="amount">₹{parseInt(formData.amount).toLocaleString("en-IN")}</span>
                    </div>
                    <div className="summary-divider"></div>
                    <div className="summary-row balance-after">
                      <span>Balance After Transfer:</span>
                      <span className="balance">
                        ₹{((account?.balance || 0) - parseInt(formData.amount || 0)).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Transfer;
