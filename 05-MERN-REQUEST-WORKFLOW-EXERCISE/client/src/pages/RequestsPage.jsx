import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { getMyRequests, getAllRequests } from "../api/requestApi";
import StatusBadge from "../components/StatusBadge";
import Loading from "../components/Loading";
import Message from "../components/Message";

const RequestsPage = () => {
  const { user } = useAuth();
  const location = useLocation();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const success = location.state?.message || "";
  const visibleRequests = requests.filter(
    (request) => !statusFilter || request.status === statusFilter
  );
  const isOwnedDraft = (request) =>
    user?.role === "USER" &&
    request.status === "DRAFT" &&
    Boolean(request.user?._id) &&
    String(request.user._id) === String(user.id);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        user?.role === "ADMIN"
          ? await getAllRequests(statusFilter)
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
}, [user?.role, statusFilter]);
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
      <Message type="success">{success}</Message>

      <div className="form-group">
        <label htmlFor="request-status-filter">Filter by status</label>
        <select
          id="request-status-filter"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="">All statuses</option>
          {user?.role === "USER" && <option value="DRAFT">Draft</option>}
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {visibleRequests.length === 0 ? (
        <div className="empty-state">
          <h3>No requests yet.</h3>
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
              {visibleRequests.map((request) => (
                <tr key={request._id}>
                  <td>{request.loanType}</td>
                  <td>₹{Number(request.amount).toLocaleString("en-IN")}</td>
                  <td>{request.tenureMonths} months</td>
                  <td>
                    <StatusBadge status={request.status} />
                  </td>

                  {user?.role === "ADMIN" && (
                    <td>
                      {request.user?.name || "Unknown"}
                      {request.user?.email && <div>{request.user.email}</div>}
                    </td>
                  )}

                  <td>
                    {new Date(request.createdAt).toLocaleDateString("en-IN")}
                  </td>

                  <td>
                    {isOwnedDraft(request) && (
                      <Link
                        to={`/requests/${request._id}`}
                        state={{ editDraft: true }}
                        className="btn btn-small btn-secondary"
                      >
                        Edit
                      </Link>
                    )}{" "}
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