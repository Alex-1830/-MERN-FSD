import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getMyRequests, getAllRequests } from "../api/requestApi";
import StatusBadge from "../components/StatusBadge";
import Loading from "../components/Loading";
import Message from "../components/Message";

const RequestsPage = () => {
  const { user } = useAuth();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        user?.role === "ADMIN"
          ? await getAllRequests()
          : await getMyRequests();

      setRequests(response.data?.requests || response.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load loan requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  // eslint-disable-next-line react-hooks/set-state-in-effect
  fetchRequests();
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [user?.role]);
  if (loading) return <Loading message="Loading loan requests..." />;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>{user?.role === "ADMIN" ? "Loan Applications" : "My Requests"}</h1>
          <p>View and manage loan application details.</p>
        </div>

        {user?.role === "USER" && (
          <Link to="/requests/new" className="btn btn-primary">
            + New Request
          </Link>
        )}
      </div>

      <Message>{error}</Message>

      {requests.length === 0 ? (
        <div className="empty-state">
          <h3>No requests found</h3>
          <p>Your loan requests will appear here.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="requests-table">
            <thead>
              <tr>
                <th>Loan Type</th>
                <th>Amount</th>
                <th>Tenure</th>
                <th>Status</th>
                {user?.role === "ADMIN" && <th>Applicant</th>}
                <th>Created</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {requests.map((request) => (
                <tr key={request._id}>
                  <td>{request.loanType}</td>
                  <td>₹{Number(request.amount).toLocaleString("en-IN")}</td>
                  <td>{request.tenureMonths} months</td>
                  <td>
                    <StatusBadge status={request.status} />
                  </td>

                  {user?.role === "ADMIN" && (
                    <td>{request.user?.name || "Unknown"}</td>
                  )}

                  <td>
                    {new Date(request.createdAt).toLocaleDateString("en-IN")}
                  </td>

                  <td>
                    <Link
                      to={`/requests/${request._id}`}
                      className="btn btn-small btn-secondary"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Link to="/dashboard" className="back-link">
        ← Back to Dashboard
      </Link>
    </div>
  );
};

export default RequestsPage;