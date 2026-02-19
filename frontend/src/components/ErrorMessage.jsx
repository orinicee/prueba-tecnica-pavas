const ErrorMessage = ({ message, onClose }) => {
  if (!message) return null

  return (
    <div className="card" style={{ backgroundColor: '#fff3cd', border: '1px solid #ffc107' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="error-message" style={{ color: '#856404' }}>{message}</span>
        {onClose && (
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px' }}>
            ×
          </button>
        )}
      </div>
    </div>
  )
}

export default ErrorMessage
