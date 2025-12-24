import { useState, useEffect } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import "./TransactionHistory.css";

function TransactionHistory() {
  const { account } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    status: ""
  });

  useEffect(() => {
    fetchTransactions();
  }, [filters]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {};
      if (filters.status) params.status = filters.status;

      const queryString = new URLSearchParams(params).toString();
      const endpoint = queryString ? `/transactions?${queryString}` : "/transactions";
      
      const response = await api.get(endpoint);
      setTransactions(response.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load transactions");
      console.error("Failed to fetch transactions:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters({ ...filters, [field]: value });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR"
    }).format(amount);
  };

  const getTransactionType = (transaction) => {
    if (!account) return "TRANSFER";
    // If the transaction is from my account, it's a debit (sent)
    // If the transaction is to my account, it's a credit (received)
    return transaction.fromAccount?._id === account._id ? "DEBIT" : "CREDIT";
  };

  if (loading) {
    return (
      <div className="loading-container">
        <p>Loading transactions...</p>
      </div>
    );
  }

  return (
    <div className="transaction-history">
      <div className="page-header">
        <h2>Transaction History</h2>
      </div>

      <div className="filters-card">
        <div className="filters-grid">
          <div className="form-group">
            <label>Filter by Status</label>
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange("status", e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="SUCCESS">Success</option>
              <option value="FAILED">Failed</option>
              <option value="PENDING">Pending</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <span>✗</span> {error}
          <button onClick={fetchTransactions} className="retry-btn">Retry</button>
        </div>
      )}

      <div className="transactions-list">
        {transactions.length === 0 ? (
          <p className="empty-state">
            No transactions found. Transfer money to see your transaction history!
          </p>
        ) : (
          transactions.map((transaction) => {
            const transactionType = getTransactionType(transaction);
            return (
              <div key={transaction._id} className="transaction-item">
                <div className="transaction-main">
                  <div className="transaction-details">
                    <div className="transaction-type">
                      {transactionType === "CREDIT" ? "📥 Received" : "📤 Sent"}
                    </div>
                    <div className="transaction-accounts">
                      <p className="account-info">
                        From: <span className="account-number">{transaction.fromAccount?.accountNumber || "N/A"}</span>
                      </p>
                      <p className="account-info">
                        To: <span className="account-number">{transaction.toAccount?.accountNumber || "N/A"}</span>
                      </p>
                    </div>
                  </div>
                  <div className="transaction-amount-section">
                    <div className={`transaction-amount ${transactionType === "DEBIT" ? "debit" : "credit"}`}>
                      {transactionType === "DEBIT" ? "-" : "+"} {formatAmount(transaction.amount)}
                    </div>
                    <span className={`transaction-status status-${transaction.status.toLowerCase()}`}>
                      {transaction.status}
                    </span>
                  </div>
                </div>
                <div className="transaction-footer">
                  <div className="transaction-date">
                    {formatDate(transaction.createdAt)}
                  </div>
                  {transaction.metadata?.description && (
                    <div className="transaction-description">
                      {transaction.metadata.description}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default TransactionHistory;
