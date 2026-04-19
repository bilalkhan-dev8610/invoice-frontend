import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, X } from '@phosphor-icons/react';

const Toast = ({ message, type = 'success', onClose }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 300);
    }, 3500);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium transition-all duration-300 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
      } ${
        type === 'success'
          ? 'bg-white border-green-200 text-green-700'
          : 'bg-white border-red-200 text-red-600'
      }`}
    >
      {type === 'success' ? (
        <CheckCircle size={18} weight="fill" className="text-green-500 shrink-0" />
      ) : (
        <XCircle size={18} weight="fill" className="text-red-500 shrink-0" />
      )}
      <span>{message}</span>
      <button onClick={() => { setVisible(false); setTimeout(onClose, 300); }} className="ml-2 text-surface-400 hover:text-surface-600">
        <X size={14} />
      </button>
    </div>
  );
};

export default Toast;
