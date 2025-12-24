import { Routes, Route, Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Payees from "./pages/Payees";
import Transfer from "./pages/Transfer";
import TransactionHistory from "./pages/TransactionHistory";
import Profile from "./pages/Profile";
import "./styles/App.css";

function App() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="app">
      {isAuthenticated && (
        <header className="header">
          <div className="container">
            <h1 className="logo">💰 Banking System</h1>
            <nav className="nav">
              <Link to="/dashboard" className="nav-link">
                Dashboard
              </Link>
              <Link to="/payees" className="nav-link">
                Payees
              </Link>
              <Link to="/transfer" className="nav-link">
                Transfer
              </Link>
              <Link to="/transactions" className="nav-link">
                History
              </Link>
              <div className="nav-user">
                <span className="user-name">{user?.name}</span>
                <div className="user-menu">
                  <button className="user-icon-btn">
                    <span className="user-icon">👤</span>
                  </button>
                  <div className="dropdown-menu">
                    <div className="dropdown-item user-info">
                      <div className="user-info-name">{user?.name}</div>
                      <div className="user-info-email">{user?.email}</div>
                    </div>
                    <div className="dropdown-divider"></div>
                    <button className="dropdown-item" onClick={() => navigate('/profile')}>
                      <span className="dropdown-icon">✏️</span>
                      Edit Profile
                    </button>
                    <button className="dropdown-item logout-item" onClick={logout}>
                      <span className="dropdown-icon">🚪</span>
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            </nav>
          </div>
        </header>
      )}

      <main className="main">
        <div className="container">
          <Routes>
            {/* Public Routes */}
            <Route
              path="/login"
              element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />}
            />
            <Route
              path="/signup"
              element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Signup />}
            />

            {/* Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/payees"
              element={
                <ProtectedRoute>
                  <Payees />
                </ProtectedRoute>
              }
            />
            <Route
              path="/transfer"
              element={
                <ProtectedRoute>
                  <Transfer />
                </ProtectedRoute>
              }
            />
            <Route
              path="/transactions"
              element={
                <ProtectedRoute>
                  <TransactionHistory />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            {/* Default Route */}
            <Route
              path="/"
              element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />}
            />
          </Routes>
        </div>
      </main>

      {isAuthenticated && (
        <footer className="footer">
          <div className="container">
            <p>Banking Money Transfer System | Built with React, Express & MongoDB</p>
          </div>
        </footer>
      )}
    </div>
  );
}

export default App;
