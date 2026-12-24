import { Link } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/useAuth";
import Message from "../components/Message";

const DashboardPage = () => {
  const { user, logout, refreshUser } = useAuth();
  const [message, setMessage] = useState("");
  const [refreshError, setRefreshError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handleLogout = async () => {
    await logout();
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setMessage("");
    setRefreshError(false);

    try {
      await refreshUser();
      setMessage("Profile refreshed.");
    } catch (error) {
      setRefreshError(true);
      setMessage(error.response?.data?.message || "Unable to refresh profile.");
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div>
          <h1>Bank Loan Portal</h1>
          <p>Request Workflow Management System</p>
        </div>

        <button className="btn btn-secondary" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <section className="welcome-section">
        <Message type={refreshError ? "error" : "success"}>{message}</Message>
        <h2>Welcome, {user?.name}!</h2>
        <p>
          Your role: <strong>{user?.role}</strong>
        </p>
        <p>Email: {user?.email}</p>
        {user?.age !== undefined && <p>Age: {user.age}</p>}
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleRefresh}
          disabled={refreshing}
        >
          {refreshing ? "Refreshing..." : "Reload Profile"}
        </button>
      </section>

      {user?.role === "USER" ? (
        <section className="dashboard-cards">
          <div className="dashboard-card">
            <h3>My Loan Requests</h3>
            <p>View and manage your loan applications.</p>
            <Link to="/requests" className="btn btn-primary">
              View Requests
            </Link>
          </div>

          <div className="dashboard-card">
            <h3>New Loan Request</h3>
            <p>Create a new loan application and submit it for approval.</p>
            <Link to="/requests/new" className="btn btn-primary">
              Apply for Loan
            </Link>
          </div>
        </section>
      ) : (
        <section className="dashboard-cards">
          <div className="dashboard-card">
            <h3>Loan Applications</h3>
            <p>Review submitted loan requests and manage decisions.</p>
            <Link to="/requests" className="btn btn-primary">
              Manage Requests
            </Link>
          </div>
        </section>
      )}
    </div>
  );
};

export default DashboardPage;