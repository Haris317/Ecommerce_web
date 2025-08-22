import { FaTrash, FaTimes, FaExclamationTriangle } from 'react-icons/fa';
import './DeleteConfirmModal.css';

const DeleteConfirmModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = "Delete Product", 
  message = "Are you sure you want to delete this product?",
  itemName = "",
  isLoading = false 
}) => {
  if (!isOpen) return null;

  return (
    <div className="delete-modal-overlay" onClick={onClose}>
      <div className="delete-modal" onClick={(e) => e.stopPropagation()}>
        <div className="delete-modal-header">
          <div className="delete-modal-icon">
            <FaExclamationTriangle />
          </div>
          <button className="delete-modal-close" onClick={onClose}>
            <FaTimes />
          </button>
        </div>
        
        <div className="delete-modal-content">
          <h3 className="delete-modal-title">{title}</h3>
          <p className="delete-modal-message">{message}</p>
          {itemName && (
            <div className="delete-modal-item">
              <strong>"{itemName}"</strong>
            </div>
          )}
          <p className="delete-modal-warning">
            This action cannot be undone.
          </p>
        </div>
        
        <div className="delete-modal-actions">
          <button 
            className="delete-modal-cancel" 
            onClick={onClose}
            disabled={isLoading}
          >
            Cancel
          </button>
          <button 
            className="delete-modal-confirm" 
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <div className="delete-spinner"></div>
                Deleting...
              </>
            ) : (
              <>
                <FaTrash />
                Delete
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;