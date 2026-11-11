import { useEffect } from 'react';

type ToastVariant = 'success' | 'error';

interface ToastProps {
  message: string;
  variant?: ToastVariant;
  onClose: () => void;
  duration?: number;
}

const variantClasses: Record<ToastVariant, string> = {
  success: 'bg-secondary-dark text-white',
  error: 'bg-danger text-white',
};

const Toast = ({ message, variant = 'success', onClose, duration = 4000 }: ToastProps) => {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`fixed bottom-4 right-4 z-50 flex items-center gap-4 rounded-md px-4 py-3 shadow-lg ${variantClasses[variant]}`}
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Fechar aviso"
        className="font-bold focus-visible:outline-2 focus-visible:outline-white"
      >
        ×
      </button>
    </div>
  );
};

export default Toast;
