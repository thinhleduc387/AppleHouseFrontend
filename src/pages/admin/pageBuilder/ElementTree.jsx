import React from "react";
import { useTranslation } from "react-i18next";

const ElementTree = ({
  sortedRows = [],
  selectedRowId,
  selectedBlockId,
  onAddRow,
  onAddBlock,
  onSelectRow,
  onSelectBlock,
  onDeleteRow,
  onEditBlock,
}) => {
  const { t } = useTranslation("pageBuilderAdmin");
  return (
    <div className="sticky top-20 theme-card border theme-border rounded p-4 shadow-sm space-y-4 max-h-[calc(100vh-8rem)] overflow-auto">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-gray-900 dark:text-gray-100">
          {t("elementTree")}
        </h2>
        <button
          onClick={onAddRow}
          className="px-2 py-1 text-sm bg-blue-500 text-white rounded"
        >
          {t("addRow")}
        </button>
      </div>

      <div className="space-y-2">
        {sortedRows.map((row, idx) => {
          const blocks = [...(row.blocks || [])].sort((a, b) => (a.order || 0) - (b.order || 0));
          const isSelectedRow = selectedRowId === row.id;
          return (
            <div
              key={row.id}
              className={`border rounded p-2 space-y-2 ${
                isSelectedRow ? "bg-blue-50 dark:bg-blue-900/30 border-blue-400" : "bg-gray-50 dark:bg-gray-800"
              }`}
            >
              <div className="flex items-center justify-between">
                <button
                  className={`text-left text-sm font-semibold ${
                    isSelectedRow ? "text-blue-700 dark:text-blue-200" : "text-gray-800 dark:text-gray-200"
                  }`}
                  onClick={() => onSelectRow(row.id, blocks[0]?.id || null)}
                >
                  {t("rowLabel", { index: idx + 1, count: blocks.length })}
                </button>
                <button
                  className="px-2 py-1 text-[11px] border rounded text-red-500 bg-white dark:bg-gray-900 dark:text-red-300"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteRow(row.id);
                  }}
                >
                  ✕
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  className="px-2 py-1 text-[11px] border rounded"
                  onClick={() => onAddBlock("hero_section", row.id)}
                >
                  {t("addHero")}
                </button>
                <button
                  className="px-2 py-1 text-[11px] border rounded"
                  onClick={() => onAddBlock("card_section", row.id)}
                >
                  {t("addCard")}
                </button>
                <button
                  className="px-2 py-1 text-[11px] border rounded"
                  onClick={() => onAddBlock("main_banner", row.id)}
                >
                  {t("addBanner")}
                </button>
                <button
                  className="px-2 py-1 text-[11px] border rounded"
                  onClick={() => onAddBlock("flash_sale", row.id)}
                >
                  {t("addFlashSale")}
                </button>
              </div>

              <div className="pl-2 space-y-1">
                {blocks.map((block, bIdx) => (
                  <div
                    key={block.id}
                    className={`flex items-center justify-between gap-2 px-2 py-1 rounded ${
                      selectedBlockId === block.id
                        ? "bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700"
                        : "bg-white dark:bg-gray-900 border border-transparent"
                    }`}
                  >
                    <button
                      className="flex-1 text-left text-xs"
                      onClick={() => onSelectBlock(row.id, block.id)}
                    >
                      {bIdx + 1}. {block.type} {block.locked ? `(${t("locked")})` : ""}
                    </button>
                    <button
                      className="text-[11px] px-2 py-1 border rounded bg-white dark:bg-gray-800 dark:text-gray-200"
                      onClick={() => onEditBlock(row.id, block.id)}
                    >
                      {t("action.edit", { defaultValue: "Edit" })}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        {!sortedRows.length && (
          <p className="text-xs text-gray-500 dark:text-gray-300">
            {t("noBlocks")}
          </p>
        )}
      </div>
    </div>
  );
};

export default ElementTree;
