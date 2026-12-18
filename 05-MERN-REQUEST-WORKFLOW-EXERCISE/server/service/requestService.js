const editableFields = [
  "loanType",
  "amount",
  "tenureMonths",
  "purpose",
];

const populateRequest = (query) => {
  return query
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
};

const getEditableData = (body) => {
  const data = {};

  for (const field of editableFields) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      data[field] = body[field];
    }
  }

  return data;
};

module.exports = {
  editableFields,
  populateRequest,
  getEditableData,
};