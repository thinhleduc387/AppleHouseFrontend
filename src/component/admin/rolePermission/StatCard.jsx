import React from "react";

const StatCard = ({ title, value, icon: Icon, bgColor, iconColor }) => {
  return (
    <div className="theme-card rounded-xl shadow-md border theme-border p-4 sm:p-5 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-300 font-medium">
            {title}
          </p>
          <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">
            {value}
          </p>
        </div>
        <div className={`p-2.5 sm:p-3 ${bgColor} rounded-lg`}>
          <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${iconColor}`} />
        </div>
      </div>
    </div>
  );
};

export default StatCard;
