import React from 'react';

const Modal = ({ open, title, children, onClose, onConfirm, confirmText = 'Confirm', confirmDisabled = false }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-lg shadow-lg max-w-lg w-full p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
        </div>

        <div className="mb-4">{children}</div>

        <div className="flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 bg-gray-100 rounded">Cancel</button>
          <button disabled={confirmDisabled} onClick={onConfirm} className="px-4 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">{confirmText}</button>
        </div>
      </div>
    </div>
  );
};

export default Modal;
