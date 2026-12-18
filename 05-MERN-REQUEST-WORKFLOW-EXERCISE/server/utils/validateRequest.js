const validateRequest = (data) => {
  const errors = {};

  const allowedLoanTypes = ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"];

  if (!allowedLoanTypes.includes(data.loanType)) {
    errors.loanType = "Please select a valid loan type.";
  }

  const amount = Number(data.amount);

  if (
    data.amount === "" ||
    data.amount === undefined ||
    !Number.isFinite(amount) ||
    amount < 10000 ||
    amount > 10000000
  ) {
    errors.amount = "Loan amount must be between 10000 and 10000000.";
  }

  const tenure = Number(data.tenureMonths);

  if (
    data.tenureMonths === "" ||
    data.tenureMonths === undefined ||
    !Number.isInteger(tenure) ||
    tenure < 6 ||
    tenure > 360
  ) {
    errors.tenureMonths = "Tenure must be between 6 and 360 months.";
  }

  const purpose =
    typeof data.purpose === "string" ? data.purpose.trim() : "";

  if (purpose.length < 10 || purpose.length > 200) {
    errors.purpose = "Purpose must contain 10 to 200 characters.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

module.exports = validateRequest;