import { Link } from "react-router-dom";

const NotAllowedPage = () => {
  return (
    <div className="empty-state">
      <h1>403 - Access Denied</h1>
      <p>You do not have permission to access this page.</p>
      <Link to="/dashboard" className="btn btn-primary">
        Go to Dashboard
      </Link>
    </div>
  );
};

export default NotAllowedPage;