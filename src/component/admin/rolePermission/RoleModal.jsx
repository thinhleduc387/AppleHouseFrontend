import React from "react";
import { Plus, X } from "lucide-react";

const RoleModal = ({ isOpen, onClose, onSubmit, roleData, setRoleData, t }) => {
  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="theme-card rounded-2xl shadow-2xl w-full max-w-md transform transition-all animate-slideUp border theme-border">
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-4 sm:p-6 rounded-t-2xl">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <Plus className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-white">
                {t("modal.addTitle")}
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

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
              {t("modal.name")} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder={t("modal.namePlaceholder")}
              required
              className="w-full border-2 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-200 theme-border bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 text-sm"
              value={roleData.name}
              onChange={(e) =>
                setRoleData({ ...roleData, name: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
              {t("modal.description")}
            </label>
            <textarea
              placeholder={t("modal.descriptionPlaceholder")}
              rows="3"
              className="w-full border-2 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-200 resize-none theme-border bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 text-sm"
              value={roleData.description}
              onChange={(e) =>
                setRoleData({ ...roleData, description: e.target.value })
              }
            />
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-[1.02] text-sm"
          >
            {t("modal.create")}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RoleModal;
