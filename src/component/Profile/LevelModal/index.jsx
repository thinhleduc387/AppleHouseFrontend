import React from "react";
import { X } from "lucide-react";
import { TfiCup, TfiMedall, TfiCrown, TfiStar, TfiGift } from "react-icons/tfi";

const iconOptions = [
  { value: "cup", label: "Cup", Icon: TfiCup },
  { value: "medal", label: "Medal", Icon: TfiMedall },
  { value: "crown", label: "Crown", Icon: TfiCrown },
  { value: "star", label: "Star", Icon: TfiStar },
  { value: "gift", label: "Gift", Icon: TfiGift },
];

const getIconComponent = (iconName) => {
  const found = iconOptions.find((item) => item.value === iconName);
  return found ? found.Icon : null;
};

const LevelModal = ({
  isOpen,
  onClose,
  level,
  nextLevel,
  levelBenefitDescriptions,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="relative w-full max-w-3xl mx-4 bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Chi tiết Level
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Progress to Next Level */}
          {nextLevel && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Tiến trình đến level tiếp theo
              </h3>

              {/* Visual Path */}
              <div className="relative py-8">
                {/* Connection Line */}
                <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-200 dark:bg-gray-600 -translate-y-1/2"></div>

                <div className="relative flex justify-between items-center">
                  {/* Current Level Node */}
                  <div className="flex flex-col items-center z-10">
                    <div
                      className="w-16 h-16 rounded-full bg-white dark:bg-gray-800 border-4 flex items-center justify-center shadow-lg"
                      style={{ borderColor: level?.current_level?.color }}
                    >
                      {level?.current_level?.icon &&
                        (() => {
                          const IconComponent = getIconComponent(
                            level.current_level.icon
                          );
                          return IconComponent ? (
                            <IconComponent
                              className="text-2xl"
                              style={{ color: level.current_level.color }}
                            />
                          ) : null;
                        })()}
                    </div>
                    <div className="mt-2 text-center">
                      <p
                        className="text-sm font-semibold"
                        style={{ color: level?.current_level?.color }}
                      >
                        {level?.current_level?.display_name}
                      </p>
                    </div>
                  </div>

                  {/* Next Level Node */}
                  <div className="flex flex-col items-center z-10">
                    <div
                      className="w-16 h-16 rounded-full bg-white dark:bg-gray-800 border-4 flex items-center justify-center shadow-lg"
                      style={{ borderColor: nextLevel?.color }}
                    >
                      {nextLevel?.icon &&
                        (() => {
                          const IconComponent = getIconComponent(
                            nextLevel.icon
                          );
                          return IconComponent ? (
                            <IconComponent
                              className="text-2xl"
                              style={{ color: nextLevel.color }}
                            />
                          ) : null;
                        })()}
                    </div>
                    <div className="mt-2 text-center">
                      <p
                        className="text-sm font-semibold"
                        style={{ color: nextLevel?.color }}
                      >
                        {nextLevel?.display_name}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Progress Bars */}
              <div className="space-y-4 bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                {/* Orders Progress */}
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600 dark:text-gray-300">
                      Số đơn hàng
                    </span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      {level?.order_count || 0} /{" "}
                      {nextLevel?.orders_required || 0}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-3 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-500 flex items-center justify-end pr-1"
                      style={{
                        width: `${Math.min(
                          ((level?.order_count || 0) /
                            (nextLevel?.orders_required || 1)) *
                            100,
                          100
                        )}%`,
                      }}
                    >
                      {((level?.order_count || 0) /
                        (nextLevel?.orders_required || 1)) *
                        100 >=
                        10 && (
                        <span className="text-[10px] text-white font-bold">
                          {Math.round(
                            ((level?.order_count || 0) /
                              (nextLevel?.orders_required || 1)) *
                              100
                          )}
                          %
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Còn thiếu:{" "}
                    {Math.max(
                      0,
                      (nextLevel?.orders_required || 0) -
                        (level?.order_count || 0)
                    )}{" "}
                    đơn hàng
                  </p>
                </div>

                {/* Money Progress */}
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600 dark:text-gray-300">
                      Tổng chi tiêu
                    </span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      {(level?.total_spent || 0).toLocaleString("vi-VN")} ₫ /{" "}
                      {(nextLevel?.money_required || 0).toLocaleString("vi-VN")}{" "}
                      ₫
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-3 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-green-500 to-green-600 rounded-full transition-all duration-500 flex items-center justify-end pr-1"
                      style={{
                        width: `${Math.min(
                          ((level?.total_spent || 0) /
                            (nextLevel?.money_required || 1)) *
                            100,
                          100
                        )}%`,
                      }}
                    >
                      {((level?.total_spent || 0) /
                        (nextLevel?.money_required || 1)) *
                        100 >=
                        10 && (
                        <span className="text-[10px] text-white font-bold">
                          {Math.round(
                            ((level?.total_spent || 0) /
                              (nextLevel?.money_required || 1)) *
                              100
                          )}
                          %
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Còn thiếu:{" "}
                    {Math.max(
                      0,
                      (nextLevel?.money_required || 0) -
                        (level?.total_spent || 0)
                    ).toLocaleString("vi-VN")}{" "}
                    ₫
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Level Benefits */}
          {levelBenefitDescriptions && levelBenefitDescriptions.length > 0 && (
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
                <TfiGift
                  className="text-xl"
                  style={{ color: level?.current_level?.color }}
                />
                Quyền lợi của level hiện tại
              </h3>
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-gray-700 dark:to-gray-600 p-5 rounded-xl">
                <ul className="space-y-3">
                  {levelBenefitDescriptions.map((benefit, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 text-gray-700 dark:text-gray-200"
                    >
                      <span className="flex-shrink-0 w-6 h-6 bg-gradient-to-br from-amber-400 to-orange-500 dark:from-amber-500 dark:to-orange-600 rounded-full flex items-center justify-center text-white text-xs font-bold mt-0.5">
                        {index + 1}
                      </span>
                      <span className="flex-1 text-sm leading-relaxed">
                        {benefit}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end p-6 border-t border-gray-200 dark:border-gray-700 sticky bottom-0 bg-white dark:bg-gray-800">
          <button
            onClick={onClose}
            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-500 dark:to-indigo-500 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 dark:hover:from-blue-600 dark:hover:to-indigo-600 transition-all duration-300 font-semibold shadow-lg"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default React.memo(LevelModal);
