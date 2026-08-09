import React from 'react';

interface AlertProps {
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  onClose?: () => void;
}

const Alert: React.FC<AlertProps> = ({ type, message, onClose }) => {
  const styles = {
    success: 'bg-green-100 border-green-400 text-green-700',
    error: 'bg-red-100 border-red-400 text-red-700',
    warning: 'bg-yellow-100 border-yellow-400 text-yellow-700',
    info: 'bg-blue-100 border-blue-400 text-blue-700',
  };

  return (
    <div className={`${styles[type]} border-l-4 p-4 rounded-lg mb-4 flex justify-between items-start`}>
      <span>{message}</span>
      {onClose && (
        <button onClick={onClose} className="text-gray-500 hover:text-gray-700 ml-4">
          ×
        </button>
      )}
    </div>
  );
};

export default Alert;