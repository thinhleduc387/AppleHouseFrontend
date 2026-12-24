import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { TfiCup, TfiMedall, TfiCrown, TfiStar, TfiGift } from "react-icons/tfi";
import { useTranslation } from "react-i18next";

const iconOptions = [
  { value: "cup", label: "Cup", Icon: TfiCup },
  { value: "medal", label: "Medal", Icon: TfiMedall },
  { value: "crown", label: "Crown", Icon: TfiCrown },
  { value: "star", label: "Star", Icon: TfiStar },
  { value: "gift", label: "Gift", Icon: TfiGift },
];

const colorOptions = [
  { value: "#9CA3AF", label: "colors.silver" },
  { value: "#F59E0B", label: "colors.gold" },
  { value: "#8B5CF6", label: "colors.purple" },
  { value: "#3B82F6", label: "colors.blue" },
  { value: "#EF4444", label: "colors.red" },
  { value: "#10B981", label: "colors.green" },
  { value: "#EC4899", label: "colors.pink" },
];

const CreateEditLevelModal = ({ isOpen, onClose, level, onSave }) => {
  const { t } = useTranslation("level");
  const [formData, setFormData] = useState({
    level_number: "",
    name: "",
    display_name: "",
    orders_required: 0,
    money_required: 0,
    icon: "cup",
    color: "#3B82F6",
    is_active: true,
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (level) {
      setFormData({
        level_number: level.level_number,
        name: level.name,
        display_name: level.display_name,
        orders_required: level.orders_required,
        money_required: level.money_required,
        icon: level.icon || "cup",
        color: level.color || "#3B82F6",
        is_active: level.is_active !== false,
      });
    } else {
      setFormData({
        level_number: "",
        name: "",
        display_name: "",
        orders_required: 0,
        money_required: 0,
        icon: "cup",
        color: "#3B82F6",
        is_active: true,
      });
    }
    setErrors({});
  }, [level, isOpen]);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.level_number || formData.level_number <= 0) {
      newErrors.level_number = t("modal.error.level");
    }
    if (!formData.name.trim()) {
      newErrors.name = t("modal.error.name");
    }
    if (!formData.display_name.trim()) {
      newErrors.display_name = t("modal.error.display");
    }
    if (formData.orders_required < 0) {
      newErrors.orders_required = t("modal.error.orders");
    }
    if (formData.money_required < 0) {
      newErrors.money_required = t("modal.error.money");
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSave(formData);
    }
  };

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: null });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="theme-card rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border theme-border">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-2xl font-bold">
            {level ? t("modal.editTitle") : t("modal.createTitle")}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Level Number & Name */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                {t("modal.levelNumber")} <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={formData.level_number}
                onChange={(e) =>
                  handleChange("level_number", parseInt(e.target.value) || "")
                }
                disabled={!!level}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                  errors.level_number ? "border-red-500" : "border-gray-300 dark:border-gray-700"
                } ${level ? "bg-gray-100 dark:bg-gray-800 cursor-not-allowed" : "bg-white dark:bg-gray-900"}`}
                placeholder={t("modal.placeholder.level")}
              />
              {errors.level_number && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.level_number}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                {t("modal.name")} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                  errors.name ? "border-red-500" : "border-gray-300 dark:border-gray-700"
                } bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100`}
                placeholder={t("modal.placeholder.name")}
              />
              {errors.name && (
                <p className="text-red-500 text-xs mt-1">{errors.name}</p>
              )}
            </div>
          </div>

          {/* Display Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
              {t("modal.displayName")} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.display_name}
              onChange={(e) => handleChange("display_name", e.target.value)}
              className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                errors.display_name ? "border-red-500" : "border-gray-300 dark:border-gray-700"
              } bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100`}
              placeholder={t("modal.placeholder.display")}
            />
            {errors.display_name && (
              <p className="text-red-500 text-xs mt-1">{errors.display_name}</p>
            )}
          </div>

          {/* Requirements */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                {t("modal.orders")}
              </label>
              <input
                type="number"
                value={formData.orders_required}
                onChange={(e) =>
                  handleChange("orders_required", parseInt(e.target.value) || 0)
                }
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                  errors.orders_required ? "border-red-500" : "border-gray-300 dark:border-gray-700"
                } bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100`}
                placeholder={t("modal.placeholder.orders")}
                min="0"
              />
              {errors.orders_required && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.orders_required}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                {t("modal.money")}
              </label>
              <input
                type="number"
                value={formData.money_required}
                onChange={(e) =>
                  handleChange("money_required", parseInt(e.target.value) || 0)
                }
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                  errors.money_required ? "border-red-500" : "border-gray-300 dark:border-gray-700"
                } bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100`}
                placeholder={t("modal.placeholder.money")}
                min="0"
                step="10000"
              />
              {errors.money_required && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.money_required}
                </p>
              )}
            </div>
          </div>

          {/* Icon Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
              {t("modal.icon")}
            </label>
            <div className="grid grid-cols-5 gap-3">
              {iconOptions.map((option) => {
                const IconComp = option.Icon;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleChange("icon", option.value)}
                    className={`p-4 border-2 rounded-xl transition-all flex flex-col items-center gap-2 ${
                      formData.icon === option.value
                        ? "border-blue-500 bg-blue-50 shadow-md"
                        : "border-gray-300 dark:border-gray-700 hover:border-blue-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                    }`}
                  >
                    <IconComp
                      className={`w-8 h-8 ${
                        formData.icon === option.value
                          ? "text-blue-600"
                          : "text-gray-600"
                      }`}
                    />
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-200">
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
              {t("modal.color")}
            </label>
            <div className="grid grid-cols-4 md:grid-cols-7 gap-3">
              {colorOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleChange("color", option.value)}
                  className={`p-3 border-2 rounded-xl transition-all flex flex-col items-center gap-2 ${
                    formData.color === option.value
                      ? "border-blue-500 bg-blue-50 shadow-md"
                      : "border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-blue-300"
                  }`}
                >
                  <div
                    className="w-8 h-8 rounded-full"
                    style={{ backgroundColor: option.value }}
                  ></div>
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-200">
                    {t(option.label)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Active Status */}
          <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
            <input
              type="checkbox"
              id="is_active"
              checked={formData.is_active}
              onChange={(e) => handleChange("is_active", e.target.checked)}
              className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <label
              htmlFor="is_active"
              className="text-sm font-medium text-gray-700 dark:text-gray-200 cursor-pointer"
            >
              {t("modal.isActive")}
            </label>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t theme-border">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-100 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors font-semibold"
            >
              {t("cancel")}
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all font-semibold shadow-lg"
            >
              {level ? t("edit") : t("createLevel")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEditLevelModal;
