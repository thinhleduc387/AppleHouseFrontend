import React, { useState, useRef, useEffect } from "react";
import { FaChevronDown } from "react-icons/fa";

const CustomSelect = ({ options, value, onChange, placeholder, className = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  // Đóng menu khi click bên ngoài
  const handleClickOutside = (event) => {
    if (ref.current && !ref.current.contains(event.target)) {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleClickOutside, true);
    return () => {
      document.removeEventListener("click", handleClickOutside, true);
    };
  }, []);

  const handleOptionClick = (optionValue) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  const selectedLabel =
    options.find((option) => option.value === value)?.label || placeholder;

  return (
    <div ref={ref} className={`relative w-1/3 ${className}`}>
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 flex justify-between items-center cursor-pointer transition-colors"
      >
        <span className="truncate">{selectedLabel}</span>
        <FaChevronDown
          className={`text-gray-500 dark:text-gray-300 transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </div>
      <div
        className={`absolute left-0 top-full w-full mt-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-20 transition-all duration-200 transform ${
          isOpen
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-2 pointer-events-none"
        }`}
      >
        {options.map((option) => (
          <div
            key={option.value}
            onClick={() => handleOptionClick(option.value)}
            className={`px-4 py-2 cursor-pointer hover:bg-blue-50 dark:hover:bg-gray-800 ${
              option.value === value
                ? "bg-blue-500 text-white"
                : "text-gray-800 dark:text-gray-100"
            }`}
          >
            {option.label}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CustomSelect;
