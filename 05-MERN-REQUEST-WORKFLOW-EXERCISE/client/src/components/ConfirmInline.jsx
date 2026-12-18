const ConfirmInline = ({
  message = "Are you sure?",
  onConfirm,
  onCancel,
  loading = false,
  confirmText = "Confirm",
  cancelText = "Cancel",
}) => {
  return (
    <div className="confirm-inline">
      <p>{message}</p>

      <div className="confirm-actions">
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className="btn btn-danger"
        >
          {loading ? "Please wait..." : confirmText}
        </button>

        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="btn btn-secondary"
        >
          {cancelText}
        </button>
      </div>
    </div>
  );
};

export default ConfirmInline;