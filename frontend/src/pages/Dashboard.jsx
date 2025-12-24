import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

function Dashboard() {
  const { user, account, loading: authLoading } = useAuth();

  if (authLoading) {
    return (
      <div className="loading-container">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="page-header">
        <h2>My Account</h2>
      </div>

      <div className="account-overview">
        <div className="profile-card">
          <h3>Profile Information</h3>
          <div className="profile-details">
            <div className="detail-item">
              <span className="label">Name:</span>
              <span className="value">{user?.name}</span>
            </div>
            <div className="detail-item">
              <span className="label">Email:</span>
              <span className="value">{user?.email}</span>
            </div>
            <div className="detail-item">
              <span className="label">Phone:</span>
              <span className="value">{user?.phone}</span>
            </div>
            <div className="detail-item">
              <span className="label">Address:</span>
              <span className="value">
                {user?.address?.street}, {user?.address?.city},{" "}
                {user?.address?.state} - {user?.address?.pincode}
              </span>
            </div>
          </div>
        </div>

        <div className="account-card">
          <h3>Bank Account Details</h3>
          <div className="account-details">
            <div className="detail-item">
              <span className="label">Account Number:</span>
              <span className="value account-number">{account?.accountNumber}</span>
            </div>
            <div className="detail-item">
              <span className="label">Bank:</span>
              <span className="value">{user?.bankName}</span>
            </div>
            <div className="detail-item">
              <span className="label">Branch:</span>
              <span className="value">{user?.branch}</span>
            </div>
            <div className="detail-item">
              <span className="label">IFSC Code:</span>
              <span className="value">{user?.ifscCode}</span>
            </div>
          </div>
        </div>

        <div className="balance-card">
          <h3>Available Balance</h3>
          <div className="balance-amount">₹ {account?.balance?.toLocaleString("en-IN") || 0}</div>
          <p className="balance-subtitle">Current account balance</p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
