const SuccessMessage = ({ message, onClose }) => {
  if (!message) return null

  return (
    <div className="card" style={{ backgroundColor: '#d4edda', border: '1px solid #28a745' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="success-message" style={{ color: '#155724' }}>{message}</span>
        {onClose && (
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px' }}>
            ×
          </button>
        )}
      </div>
    </div>
  )
}

export default SuccessMessage
