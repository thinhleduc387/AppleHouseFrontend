import React, { useState, useEffect } from "react";
import { X, Plus, Trash2, Save } from "lucide-react";
import { useTranslation } from "react-i18next";

const CATEGORY_COLORS = {
  discount: "blue",
  shipping: "green",
  voucher: "purple",
  support: "orange",
};

const ManageBenefitsModal = ({
  isOpen,
  onClose,
  level,
  benefitTemplates,
  currentBenefits,
  onSave,
}) => {
  const { t } = useTranslation("level");
  const [benefits, setBenefits] = useState([]);
  const [editingBenefit, setEditingBenefit] = useState(null);

  useEffect(() => {
    if (currentBenefits && currentBenefits.length > 0) {
      // Populate template info if not present
      const enrichedBenefits = currentBenefits.map((benefit) => {
        if (!benefit.template) {
          const template = benefitTemplates.find(
            (t) => t._id === benefit.benefit_template_id
          );
          return { ...benefit, template: template || {} };
        }
        return benefit;
      });
      setBenefits(enrichedBenefits);
    } else {
      setBenefits([]);
    }
  }, [currentBenefits, isOpen, benefitTemplates]);

  const handleAddBenefit = (template) => {
    const existingBenefit = benefits.find(
      (b) => b.benefit_template_id === template._id
    );

    if (existingBenefit) {
      // This shouldn't happen as the button should be disabled
      return;
    }

    let defaultValue;
    switch (template.value_type) {
      case "percentage":
      case "multiplier":
      case "threshold":
      case "amount":
        defaultValue = template.input_config?.default_value || 0;
        break;
      case "boolean":
        defaultValue = template.input_config?.default_value || false;
        break;
      case "json":
        const schema = template.input_config?.schema || {};
        defaultValue = {};
        Object.keys(schema).forEach((key) => {
          defaultValue[key] = schema[key].default;
        });
        break;
      default:
        defaultValue = null;
    }

    const newBenefit = {
      _id: `temp_${Date.now()}`,
      benefit_template_id: template._id,
      template: template,
      value: defaultValue,
      custom_description: null,
      is_active: true,
    };

    setBenefits([...benefits, newBenefit]);
  };

  const handleUpdateBenefit = (benefitId, field, value) => {
    setBenefits(
      benefits.map((b) => (b._id === benefitId ? { ...b, [field]: value } : b))
    );
  };

  const handleRemoveBenefit = (benefitId) => {
    setBenefits(benefits.filter((b) => b._id !== benefitId));
  };

  const handleSave = () => {
    const formattedBenefits = benefits.map((b) => ({
      _id: b._id?.startsWith("temp_") ? undefined : b._id,
      benefit_template_id: b.benefit_template_id,
      value: b.value,
      custom_description: b.custom_description,
      is_active: b.is_active,
    }));

    onSave(level._id, formattedBenefits);
  };

  const renderValueInput = (benefit) => {
    const template = benefit.template || {};
    const config = template.input_config || {};

    switch (template.value_type) {
      case "percentage":
      case "multiplier":
      case "threshold":
      case "amount":
        return (
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={benefit.value}
              onChange={(e) =>
                handleUpdateBenefit(
                  benefit._id,
                  "value",
                  parseFloat(e.target.value) || 0
                )
              }
              min={config.min || 0}
              max={config.max}
              step={config.step || 1}
              className="flex-1 px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder={config.placeholder}
            />
            <span className="text-sm font-semibold text-gray-600">
              {config.unit}
            </span>
          </div>
        );

      case "boolean":
        return (
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={benefit.value}
              onChange={(e) =>
                handleUpdateBenefit(benefit._id, "value", e.target.checked)
              }
              className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
              {benefit.value ? t("benefitModal.active") : t("benefitModal.inactive")}
            </span>
          </label>
        );

      case "json":
        const schema = config.schema || {};
        return (
          <div className="space-y-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
            {Object.entries(schema).map(([key, fieldConfig]) => (
              <div key={key}>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  {fieldConfig.label}
                </label>
                {fieldConfig.type === "number" ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={benefit.value[key] || fieldConfig.default}
                      onChange={(e) => {
                        const newValue = { ...benefit.value };
                        newValue[key] = parseFloat(e.target.value) || 0;
                        handleUpdateBenefit(benefit._id, "value", newValue);
                      }}
                      min={fieldConfig.min}
                      max={fieldConfig.max}
                      step={fieldConfig.step}
                      className="flex-1 px-2 py-1.5 border rounded text-sm bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-700"
                    />
                    <span className="text-xs text-gray-600">
                      {fieldConfig.unit}
                    </span>
                  </div>
                ) : fieldConfig.type === "boolean" ? (
                  <input
                    type="checkbox"
                    checked={benefit.value[key] || fieldConfig.default}
                    onChange={(e) => {
                      const newValue = { ...benefit.value };
                      newValue[key] = e.target.checked;
                      handleUpdateBenefit(benefit._id, "value", newValue);
                    }}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                ) : null}
              </div>
            ))}
          </div>
        );

      default:
        return <span className="text-sm text-gray-400">N/A</span>;
    }
  };

  if (!isOpen) return null;

  const groupedTemplates = benefitTemplates.reduce((acc, template) => {
    if (!acc[template.category]) {
      acc[template.category] = [];
    }
    acc[template.category].push(template);
    return acc;
  }, {});

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="theme-card rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col border theme-border">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">{t("benefitModal.title")}</h2>
            <p className="text-purple-100 text-sm mt-1">
              {level?.display_name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Current Benefits */}
          <div>
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center gap-2">
              {t("benefitModal.current", { count: benefits.length })}
            </h3>
            {benefits.length > 0 ? (
              <div className="space-y-3">
                {benefits.map((benefit) => {
                  const template = benefit.template || {};
                  const category = template.category || "discount";
                  return (
                    <div
                      key={benefit._id}
                      className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:shadow-md transition-shadow theme-card"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className={`px-2 py-1 text-xs font-semibold rounded-lg bg-${
                                CATEGORY_COLORS[category] || "gray"
                              }-100 text-${CATEGORY_COLORS[category] || "gray"}-700`}
                            >
                              {t(
                                `benefitModal.categories.${category}`,
                                category
                              )}
                            </span>
                            <h4 className="font-semibold text-gray-800 dark:text-gray-100">
                              {template.name || t("benefitsCount")}
                            </h4>
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-300">
                            {t(
                              `benefitModal.valueType.${template.value_type}`,
                              "N/A"
                            )}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <label className="flex items-center gap-1 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={benefit.is_active}
                              onChange={(e) =>
                                handleUpdateBenefit(
                                  benefit._id,
                                  "is_active",
                                  e.target.checked
                                )
                              }
                              className="w-4 h-4 text-blue-600 rounded"
                            />
                            <span className="text-xs text-gray-600">
                              {benefit.is_active
                                ? t("benefitModal.active")
                                : t("benefitModal.inactive")}
                            </span>
                          </label>
                          <button
                            onClick={() => handleRemoveBenefit(benefit._id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-2">
                            {t("benefitModal.valueLabel")}
                          </label>
                          {renderValueInput(benefit)}
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-2">
                            {t("benefitModal.descriptionPlaceholder")}
                          </label>
                          <input
                            type="text"
                            value={benefit.custom_description || ""}
                            onChange={(e) =>
                              handleUpdateBenefit(
                                benefit._id,
                                "custom_description",
                                e.target.value
                              )
                            }
                            className="w-full px-3 py-2 border-2 border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
                            placeholder={benefit.template.display_template}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 bg-gray-50 dark:bg-gray-900 rounded-xl">
                <p className="text-gray-400 dark:text-gray-300">
                  {t("noBenefits")}
                </p>
              </div>
            )}
          </div>

          {/* Available Templates */}
          <div>
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4">
              {t("addBenefits")}
            </h3>
            <div className="space-y-4">
              {Object.entries(groupedTemplates).map(([category, templates]) => (
                <div key={category}>
                  <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-2 flex items-center gap-2">
                    <span
                      className={`w-3 h-3 rounded-full bg-${
                        CATEGORY_COLORS[category] || "gray"
                      }-500`}
                    ></span>
                    {t(`benefitModal.categories.${category}`, category)}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {templates.map((template) => {
                      const isAdded = benefits.some(
                        (b) => b.benefit_template_id === template._id
                      );
                      return (
                        <button
                          key={template._id}
                          onClick={() => handleAddBenefit(template)}
                          disabled={isAdded}
                          className={`p-3 border-2 rounded-xl text-left transition-all ${
                            isAdded
                              ? "border-gray-200 bg-gray-50 cursor-not-allowed opacity-50"
                              : "border-gray-300 dark:border-gray-700 hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-gray-800"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <p className="font-semibold text-sm text-gray-800 dark:text-gray-100">
                                {template.name}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-300 mt-1">
                                {t(
                                  `benefitModal.valueType.${template.value_type}`,
                                  ""
                                )}
                              </p>
                            </div>
                            {!isAdded && (
                              <Plus className="w-5 h-5 text-blue-600" />
                            )}
                            {isAdded && (
                              <span className="text-xs text-gray-500 dark:text-gray-300">
                                {t("benefitModal.added")}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t theme-border p-6 bg-gray-50 dark:bg-gray-900">
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-100 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors font-semibold"
            >
              {t("cancel")}
            </button>
            <button
              onClick={handleSave}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all font-semibold shadow-lg flex items-center justify-center gap-2"
            >
              <Save className="w-5 h-5" />
              {t("benefitModal.save")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageBenefitsModal;
