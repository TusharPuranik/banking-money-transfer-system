import { formatCurrency } from "../utils/helpers";

function AccountCard({ account, onRefresh }) {
  return (
    <div className="account-card">
      <div className="account-header">
        <h3 className="account-name">{account.name}</h3>
        <span
          className={`account-status ${account.isActive ? "active" : "inactive"}`}
        >
          {account.isActive ? "Active" : "Inactive"}
        </span>
      </div>
      <div className="account-balance">
        <p className="balance-label">Balance</p>
        <p className="balance-amount">
          {formatCurrency(account.balance, account.currency)}
        </p>
      </div>
      <div className="account-footer">
        <small className="account-id">ID: {account._id}</small>
      </div>
    </div>
  );
}

export default AccountCard;
