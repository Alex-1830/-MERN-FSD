export const validateRegistration = (data) => {
  const errors = {};

  if (!data.name?.trim()) {
    errors.name = "Name is required.";
  }

  if (!data.email?.trim()) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (
    data.age === "" ||
    !Number.isInteger(Number(data.age)) ||
    Number(data.age) < 18
  ) {
    errors.age = "You must be at least 18 years old.";
  }

  if (!data.password || data.password.length < 6) {
    errors.password = "Password must contain at least 6 characters.";
  }

  return errors;
};

export const validateLogin = (data) => {
  const errors = {};

  if (!data.email?.trim()) {
    errors.email = "Email is required.";
  }

  if (!data.password) {
    errors.password = "Password is required.";
  }

  return errors;
};

export const validateLoanRequest = (data) => {
  const errors = {};

  const allowedLoanTypes = [
    "HOME",
    "PERSONAL",
    "EDUCATION",
    "VEHICLE",
  ];

  if (!allowedLoanTypes.includes(data.loanType)) {
    errors.loanType = "Please select a valid loan type.";
  }

  const amount = Number(data.amount);

  if (
    data.amount === "" ||
    !Number.isFinite(amount) ||
    amount < 10000 ||
    amount > 10000000
  ) {
    errors.amount = "Amount must be between ₹10,000 and ₹1,00,00,000.";
  }

  const tenure = Number(data.tenureMonths);

  if (
    data.tenureMonths === "" ||
    !Number.isInteger(tenure) ||
    tenure < 6 ||
    tenure > 360
  ) {
    errors.tenureMonths = "Tenure must be between 6 and 360 months.";
  }

  const purpose = data.purpose?.trim() || "";

  if (purpose.length < 10 || purpose.length > 200) {
    errors.purpose = "Purpose must contain 10 to 200 characters.";
  }

  return errors;
};