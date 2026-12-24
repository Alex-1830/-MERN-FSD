import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createRequest } from "../api/requestApi";
import { validateLoanRequest } from "../utils/validators";
import Message from "../components/Message";

const RequestNewPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    loanType: "",
    amount: "",
    tenureMonths: "",
    purpose: "",
  });

  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrors({});
    setError("");

    const validationErrors = validateLoanRequest(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      setLoading(true);

      const response = await createRequest({
        ...formData,
        amount: Number(formData.amount),
        tenureMonths: Number(formData.tenureMonths),
      });

      const requestId = response.data?.request?._id || response.data?._id;

      if (requestId) {
        navigate(`/requests/${requestId}`, {
          state: { message: "Draft saved successfully." },
        });
      } else {
        navigate("/requests", {
          state: { message: "Draft saved successfully." },
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create loan request."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Create Loan Request</h1>
          <p>Enter your loan details to create a draft application.</p>
        </div>
      </div>

      <form className="form-card" onSubmit={handleSubmit} noValidate>
        <Message>{error}</Message>

        <div className="form-group">
          <label htmlFor="request-loan-type">Loan Type</label>
          <select
            id="request-loan-type"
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
          {errors.loanType && (
            <small className="field-error">{errors.loanType}</small>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="request-amount">Loan Amount (₹)</label>
          <input
            id="request-amount"
            type="number"
            name="amount"
            min="10000"
            max="10000000"
            value={formData.amount}
            onChange={handleChange}
            placeholder="Enter amount (10000 - 10000000)"
          />
          {errors.amount && (
            <small className="field-error">{errors.amount}</small>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="request-tenure">Tenure (Months)</label>
          <input
            id="request-tenure"
            type="number"
            name="tenureMonths"
            min="6"
            max="360"
            value={formData.tenureMonths}
            onChange={handleChange}
            placeholder="Enter tenure (6 - 360 months)"
          />
          {errors.tenureMonths && (
            <small className="field-error">{errors.tenureMonths}</small>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="request-purpose">Purpose of Loan</label>
          <textarea
            id="request-purpose"
            name="purpose"
            value={formData.purpose}
            onChange={handleChange}
            rows="4"
            maxLength="200"
            placeholder="Explain why you need this loan (10-200 characters)"
          />
          <small>{formData.purpose.length}/200 characters</small>
          {errors.purpose && (
            <small className="field-error">{errors.purpose}</small>
          )}
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Draft"}
          </button>

          <Link to="/requests" className="btn btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
};

export default RequestNewPage;