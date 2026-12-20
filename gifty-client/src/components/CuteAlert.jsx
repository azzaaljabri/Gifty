import { Modal, ModalBody, Button } from "reactstrap";
import { FaGift, FaHeart, FaExclamationCircle } from "react-icons/fa";


const CuteAlert = ({ isOpen, type = "success", title, message, confirmText = "Yes", onClose, onConfirm }) => {
  const icon =
    type === "error" ? <FaExclamationCircle /> : type === "confirm" ? <FaHeart /> : <FaGift />;

  return (
    <Modal isOpen={isOpen} toggle={onClose} centered className="cute-alert">
      <ModalBody className="text-center p-4">
        <div className={`cute-alert-icon ${type}`}>{icon}</div>
        <h4 className="mt-3 mb-2">{title}</h4>
        {message && <p className="text-muted mb-4">{message}</p>}

        {type === "confirm" ? (
          <div className="d-flex gap-2 justify-content-center">
            <Button outline color="secondary" className="cute-btn" onClick={onClose}>Cancel</Button>
            <Button color="danger" className="cute-btn" onClick={onConfirm}>{confirmText}</Button>
          </div>
        ) : (
          <Button color="danger" className="cute-btn px-5" onClick={onClose}>OK</Button>
        )}
      </ModalBody>
    </Modal>
  );
};

export default CuteAlert;
