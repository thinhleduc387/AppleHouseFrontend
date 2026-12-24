import React from "react";
import { formatNumber, parseNumber } from "../../../utils/format";

const SkuTable = ({
  skuList,
  variationsList,
  onPriceChange,
  onStockChange,
  t,
}) => {
  return (
    <>
      <table className="table-auto w-full mt-6 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100">
        <thead>
          <tr className="bg-gray-100 dark:bg-gray-800">
            {variationsList.map((_, index) => (
              <th
                key={index}
                className="border border-gray-200 dark:border-gray-700 px-4 py-2"
              >
                {variationsList[index]?.name ||
                  t("variationName", { index: index + 1 })}
              </th>
            ))}
            <th className="border border-gray-200 dark:border-gray-700 px-4 py-2">
              {t("price")}
            </th>
            <th className="border border-gray-200 dark:border-gray-700 px-4 py-2">
              {t("stock")}
            </th>
          </tr>
        </thead>
        <tbody>
          {skuList.map((sku, skuIndexId) => (
            <tr key={skuIndexId}>
              {sku.sku_index.map((index, idx) => (
                <td
                  key={idx}
                  className="border border-gray-200 dark:border-gray-700 px-4 py-2"
                >
                  {variationsList[idx].options[index]}
                </td>
              ))}
              <td className="border border-gray-200 dark:border-gray-700 px-4 py-2">
                <input
                  type="text"
                  value={formatNumber(sku.sku_price || "")}
                  onChange={(e) => {
                    const rawValue = parseNumber(e.target.value);
                    onPriceChange(skuIndexId, rawValue);
                  }}
                  className="w-full p-2 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                />
              </td>
              <td className="border border-gray-200 dark:border-gray-700 px-4 py-2">
                <input
                  type="number"
                  value={sku.sku_stock || ""}
                  onChange={(e) => onStockChange(skuIndexId, e.target.value)}
                  className="w-full p-2 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
};

export default SkuTable;
