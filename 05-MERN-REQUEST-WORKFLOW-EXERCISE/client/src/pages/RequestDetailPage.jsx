import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import {
  getRequestById,
  updateRequest,
  submitRequest,
  discardRequest,
  cancelRequest,
  updateRequestStatus,
} from "../api/requestApi";
import { validateLoanRequest } from "../utils/validators";
import StatusBadge from "../components/StatusBadge";
import Loading from "../components/Loading";
import Message from "../components/Message";
import ConfirmInline from "../components/ConfirmInline";

const RequestDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const [request, setRequest] = useState(null);
  const [formData, setFormData] = useState({
    loanType: "",
    amount: "",
    tenureMonths: "",
    purpose: "",
  });

  const [editing, setEditing] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(location.state?.message || "");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [confirmation, setConfirmation] = useState("");

  const isAdmin = user?.role === "ADMIN";
  const isDraft = request?.status === "DRAFT";
  const isPending = request?.status === "PENDING";
  const canEditDraft =
    user?.role === "USER" &&
    isDraft &&
    Boolean(request?.user?._id) &&
    String(request.user._id) === String(user.id);

  const fetchRequest = async (openEditor = false) => {
    if (!/^[a-f\d]{24}$/i.test(id || "")) {
      setRequest(null);
      setError("Invalid request id");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getRequestById(id);
      const data = response.data?.request || response.data;

      setRequest(data);
      setEditing(
        openEditor &&
          user?.role === "USER" &&
          data.status === "DRAFT" &&
          Boolean(data.user?._id) &&
          String(data.user._id) === String(user.id)
      );

      setFormData({
        loanType: data.loanType || "",
        amount: data.amount || "",
        tenureMonths: data.tenureMonths || "",
        purpose: data.purpose || "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load request details."
      );
    } finally {
      setLoading(false);
    }
  };

 useEffect(() => {
  // eslint-disable-next-line react-hooks/set-state-in-effect
  fetchRequest(location.state?.editDraft === true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [id]);
  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const runAction = async (action, successMessage) => {
    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      await action();

      setSuccess(successMessage);
      setConfirmation("");
      setEditing(false);

      await fetchRequest();
    } catch (err) {
      const actionError =
        err.response?.data?.message || "The action could not be completed.";
      setError(actionError);

      if (err.response?.status === 409) {
        await fetchRequest();
        setError(actionError);
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdate = async (event) => {
    event.preventDefault();

    const validationErrors = validateLoanRequest(formData);

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setFieldErrors({});

    await runAction(
      () =>
        updateRequest(id, {
          ...formData,
          amount: Number(formData.amount),
          tenureMonths: Number(formData.tenureMonths),
        }),
      "Draft updated successfully."
    );
  };

  const handleSubmitRequest = () =>
    runAction(
      () => submitRequest(id),
      "Loan request submitted successfully."
    );

  const handleDiscard = async () => {
    try {
      setActionLoading(true);
      setError("");
      await discardRequest(id);
      navigate("/requests", {
        replace: true,
        state: { message: "Draft discarded" },
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "The action could not be completed."
      );
      if (err.response?.status === 409) {
        const actionError =
          err.response?.data?.message || "The action could not be completed.";
        await fetchRequest();
        setError(actionError);
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = () =>
    runAction(
      () => cancelRequest(id),
      "Loan request cancelled successfully."
    );

  const handleDecision = (status) => {
    if (status === "REJECTED" && !remarks.trim()) {
      setError("Remarks are required when rejecting a request.");
      return;
    }

    runAction(
      () =>
        updateRequestStatus(id, {
          status,
          remarks: remarks.trim(),
        }),
      `Request ${status.toLowerCase()} successfully.`
    );
  };

  if (loading) {
    return <Loading message="Loading request details..." />;
  }

  if (!request) {
    return (
      <div className="page-container">
        <Message>{error || "Request not found."}</Message>
        <Link to="/requests" className="btn btn-secondary">
          Back to Requests
        </Link>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Loan Request Details</h1>
          <p>Request ID: {request._id}</p>
        </div>

        <StatusBadge status={request.status} />
      </div>

      <Message>{error}</Message>
      <Message type="success">{success}</Message>

      <div className="detail-card">
        <h2>Applicant Information</h2>

        <p>
          <strong>Name:</strong> {request.user?.name || "N/A"}
        </p>

        <p>
          <strong>Email:</strong> {request.user?.email || "N/A"}
        </p>

        <hr />

        <h2>Loan Information</h2>

        {editing ? (
          <form onSubmit={handleUpdate}>
            <div className="form-group">
              <label htmlFor="edit-loan-type">Loan Type</label>
              <select
                id="edit-loan-type"
                name="loanType"
                value={formData.loanType}
                onChange={handleChange}
              >
                <option value="">Select loan type</option>
                <option value="HOME">Home Loan</option>
                <option value="PERSONAL">Personal Loan</option>
                <option value="EDUCATION">Education Loan</option>
                <option value="VEHICLE">Vehicle Loan</option>
              </select>
              {fieldErrors.loanType && (
                <small className="field-error">
                  {fieldErrors.loanType}
                </small>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="edit-amount">Loan Amount (₹)</label>
              <input
                id="edit-amount"
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
              />
              {fieldErrors.amount && (
                <small className="field-error">
                  {fieldErrors.amount}
                </small>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="edit-tenure">Tenure (Months)</label>
              <input
                id="edit-tenure"
                type="number"
                name="tenureMonths"
                value={formData.tenureMonths}
                onChange={handleChange}
              />
              {fieldErrors.tenureMonths && (
                <small className="field-error">
                  {fieldErrors.tenureMonths}
                </small>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="edit-purpose">Purpose</label>
              <textarea
                id="edit-purpose"
                name="purpose"
                value={formData.purpose}
                onChange={handleChange}
                rows="4"
                maxLength="200"
              />
              {fieldErrors.purpose && (
                <small className="field-error">
                  {fieldErrors.purpose}
                </small>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={actionLoading}
            >
              {actionLoading ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setEditing(false);
                setFieldErrors({});
                setFormData({
                  loanType: request.loanType,
                  amount: request.amount,
                  tenureMonths: request.tenureMonths,
                  purpose: request.purpose,
                });
              }}
            >
              Cancel Editing
            </button>
          </form>
        ) : (
          <>
            <p>
              <strong>Loan Type:</strong> {request.loanType}
            </p>

            <p>
              <strong>Amount:</strong> ₹
              {Number(request.amount).toLocaleString("en-IN")}
            </p>

            <p>
              <strong>Tenure:</strong> {request.tenureMonths} months
            </p>

            <p>
              <strong>Purpose:</strong> {request.purpose}
            </p>
          </>
        )}

        <hr />

        <h2>Request Information</h2>

        <p>
          <strong>Created:</strong>{" "}
          {new Date(request.createdAt).toLocaleString("en-IN")}
        </p>

        <p>
          <strong>Last Updated:</strong>{" "}
          {new Date(request.updatedAt).toLocaleString("en-IN")}
        </p>

        {request.submittedAt && (
          <p>
            <strong>Submitted:</strong>{" "}
            {new Date(request.submittedAt).toLocaleString("en-IN")}
          </p>
        )}

        {request.reviewedAt && (
          <p>
            <strong>Reviewed:</strong>{" "}
            {new Date(request.reviewedAt).toLocaleString("en-IN")}
          </p>
        )}

        {request.remarks && (
          <p>
            <strong>Admin Remarks:</strong> {request.remarks}
          </p>
        )}

        {request.reviewedBy && (
          <p>
            <strong>Reviewed By:</strong>{" "}
            {request.reviewedBy.name || "Admin"}
          </p>
        )}
      </div>

      {!isAdmin && isDraft && (
        <div className="action-section">
          <h3>Draft Actions</h3>

          {!editing && canEditDraft && (
            <button
              className="btn btn-secondary"
              onClick={() => setEditing(true)}
            >
              Edit Draft
            </button>
          )}

          <button
            className="btn btn-primary"
            onClick={() => setConfirmation("submit")}
          >
            Submit
          </button>

          <button
            className="btn btn-danger"
            onClick={() => setConfirmation("discard")}
          >
            Discard
          </button>
        </div>
      )}

      {!isAdmin && isPending && (
        <div className="action-section">
          <h3>Request Actions</h3>

          <button
            className="btn btn-danger"
            onClick={() => setConfirmation("cancel")}
          >
            Cancel Request
          </button>
        </div>
      )}

      {isAdmin && isPending && (
        <div className="action-section">
          <h3>Admin Review</h3>

          <div className="form-group">
            <label>Review Remarks (Required for rejection)</label>
            <textarea
              rows="3"
              maxLength="300"
              value={remarks}
              onChange={(event) => setRemarks(event.target.value)}
              placeholder="Enter review remarks"
            />
          </div>

          <button
            className="btn btn-primary"
            onClick={() => setConfirmation("approve")}
          >
            Approve
          </button>

          <button
            className="btn btn-danger"
            onClick={() => setConfirmation("reject")}
          >
            Reject
          </button>
        </div>
      )}

      {confirmation && (
        <ConfirmInline
          message={
            confirmation === "submit"
              ? "Are you sure you want to submit this draft?"
              : confirmation === "discard"
                ? "Are you sure you want to discard this draft?"
                : confirmation === "cancel"
                  ? "Are you sure you want to cancel this request?"
                  : confirmation === "approve"
                    ? "Confirm approval of this loan request?"
                    : "Confirm rejection of this loan request?"
          }
          onConfirm={() => {
            if (confirmation === "submit") handleSubmitRequest();
            if (confirmation === "discard") handleDiscard();
            if (confirmation === "cancel") handleCancel();
            if (confirmation === "approve") handleDecision("APPROVED");
            if (confirmation === "reject") handleDecision("REJECTED");
          }}
          onCancel={() => setConfirmation("")}
          loading={actionLoading}
        />
      )}

      <Link to="/requests" className="back-link">
        ← Back to Requests
      </Link>
    </div>
  );
};

export default RequestDetailPage;