import React from "react";
import { Trash2, X } from "lucide-react";

const DeleteConfirmModal = ({ isOpen, onClose, onConfirm, roleName, t }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="theme-card rounded-2xl shadow-2xl w-full max-w-md transform transition-all animate-slideUp border theme-border">
        <div className="bg-gradient-to-r from-red-500 to-pink-600 p-4 sm:p-6 rounded-t-2xl">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <Trash2 className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-white">
                {t("deleteModal.title")}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg text-white transition-colors duration-200"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-5">
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-xl">
            <p className="text-sm sm:text-base text-gray-700 font-medium">
              {t("deleteModal.message", { name: roleName })}
            </p>
            <p className="text-xs sm:text-sm text-gray-600 mt-2">
              {t("deleteModal.warning")}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-5 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 font-semibold transition-all duration-200 hover:scale-[1.02] text-sm"
            >
              {t("deleteModal.cancel")}
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 px-5 py-3 bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-[1.02] text-sm"
            >
              {t("deleteModal.confirm")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;
