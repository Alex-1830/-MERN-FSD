import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const DashboardPage = () => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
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
        <h2>Welcome, {user?.name}!</h2>
        <p>
          Your role: <strong>{user?.role}</strong>
        </p>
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