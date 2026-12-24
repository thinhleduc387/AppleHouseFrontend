import React from "react";
import { FaTimes } from "react-icons/fa";
import CommentItem from "../../Product/Feedback/CommentItem";
import { useTranslation } from "react-i18next";

const ViewDetailsModal = ({ isOpen, onClose, selectedReview, t }) => {
  const { t: translate } = useTranslation("review");
  const tt = t || translate;
  if (!isOpen) return null;
  const { comment_productId: product } = selectedReview || {};

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 transition-opacity duration-300">
      <div className="theme-card rounded-xl shadow-2xl w-full max-w-lg sm:max-w-2xl max-h-[85vh] overflow-y-auto border theme-border">
        <div className="sticky top-0 theme-card z-10 flex justify-between items-center p-4 sm:p-6 border-b theme-border">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100">
            {tt("viewDetails")}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label={tt("close")}
          >
            <FaTimes className="w-5 h-5 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-6 sm:space-y-8">
          {selectedReview && product ? (
            <>
              {/* Product Details */}
              <div className="space-y-4">
                <h3 className="text-base sm:text-lg font-semibold text-gray-800 dark:text-gray-100">
                  {tt("productDetails")}
                </h3>
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <img
                    src={
                      product?.product_thumb ||
                      "https://via.placeholder.com/150"
                    }
                    alt={product?.product_name || tt("unknownProduct")}
                    className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm"
                  />
                  <div>
                    <p className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100">
                      {product?.product_name || tt("unknownProduct")}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                      {tt("productId")}: {product?._id || "N/A"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Review */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                  {tt("review")}
                </h3>
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-100 dark:border-gray-700">
                  <CommentItem comment={selectedReview} />
                </div>
              </div>
            </>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              {tt("loadingDetails")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ViewDetailsModal;
