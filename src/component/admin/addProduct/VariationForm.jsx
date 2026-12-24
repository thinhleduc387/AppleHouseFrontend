import React from "react";
import { IoRemoveOutline } from "react-icons/io5";
import OptionForm from "./OptionForm";
import { useTranslation } from "react-i18next";

const VariationForm = ({
  variation,
  index,
  onChange,
  onRemove,
  onOptionChange,
  onAddOption,
  onRemoveOption,
  onImageUpload,
  onRemoveImage,
  canRemove = true,
}) => {
  const { t } = useTranslation("addProduct");
  return (
    <div className="relative mb-4 p-4 w-full border rounded bg-[#f1f6ff] dark:bg-gray-800 border-gray-300 dark:border-gray-700">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-medium text-lg text-gray-900 dark:text-gray-100">
          {t("variationName", { index: index + 1 })}
        </h3>
        <button
          type="button"
          onClick={() => onRemove(index)}
          disabled={!canRemove}
          className={`text-red-500 flex items-center gap-x-1 ${
            canRemove ? "hover:text-red-700" : "opacity-50 cursor-not-allowed"
          }`}
        >
          <IoRemoveOutline className="text-xl" />
        </button>
      </div>

      <div className="flex flex-col md:flex-row mb-2">
        <label className="font-medium w-1/3 text-gray-800 dark:text-gray-200">
          {t("variationName", { index: index + 1 })}
        </label>
        <input
          type="text"
          value={variation.name}
          onChange={(e) => onChange(index, "name", e.target.value)}
          className="w-full p-2 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
        />
      </div>

      <OptionForm
        variation={variation}
        variationIndex={index}
        onOptionChange={onOptionChange}
        onAddOption={onAddOption}
        onRemoveOption={onRemoveOption}
        onImageUpload={onImageUpload} // Pass the handler
        onRemoveImage={onRemoveImage} // Pass the handler
      />
    </div>
  );
};

export default VariationForm;
