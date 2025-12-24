import { formatCurrency, formatDate, getStatusClass } from "../utils/helpers";

function TransactionItem({ transaction }) {
  return (
    <div className="transaction-item">
      <div className="transaction-main">
        <div className="transaction-accounts">
          <p className="transaction-from">
            <strong>From:</strong>{" "}
            {transaction.fromAccount?.name || transaction.fromAccount}
          </p>
          <p className="transaction-to">
            <strong>To:</strong>{" "}
            {transaction.toAccount?.name || transaction.toAccount}
          </p>
        </div>
        <div className="transaction-amount">
          {formatCurrency(transaction.amount, transaction.currency)}
        </div>
      </div>
      <div className="transaction-footer">
        <span className={`transaction-status ${getStatusClass(transaction.status)}`}>
          {transaction.status}
        </span>
        <span className="transaction-date">
          {formatDate(transaction.createdAt)}
        </span>
      </div>
    </div>
  );
}

export default TransactionItem;
