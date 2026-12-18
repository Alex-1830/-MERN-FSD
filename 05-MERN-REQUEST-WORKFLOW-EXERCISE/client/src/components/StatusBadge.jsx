const StatusBadge = ({ status }) => {
  const normalizedStatus = status?.toUpperCase() || "UNKNOWN";

  return (
    <span className={`status-badge status-${normalizedStatus.toLowerCase()}`}>
      {normalizedStatus}
    </span>
  );
};

export default StatusBadge;