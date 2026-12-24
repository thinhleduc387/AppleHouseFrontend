import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";

const ReviewModal = ({
  isOpen,
  onClose,
  selectedReview,
  replyMessage,
  onReplyChange,
  onSendReply,
  isReplyAll,
  selectedCount,
  isLoadingReply,
  t,
}) => {
  const { t: translate } = useTranslation("review");
  const tt = t || translate;
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50"
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="theme-card border theme-border rounded-3xl shadow-xl p-4 sm:p-6 max-w-md w-full mx-4 sm:max-w-lg"
          >
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-gray-100 mb-5">
              {isReplyAll
                ? tt("replyAllModalTitle", {
                    count: selectedCount,
                  })
                : tt("replyModalTitle")}
            </h3>
            {!isReplyAll && (
              <div className="mb-5">
                <p className="text-gray-700 dark:text-gray-200 font-medium text-sm">
                  {tt("commentLabel")}
                </p>
                <p className="text-gray-600 dark:text-gray-200 mt-1 text-sm sm:text-base bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                  {selectedReview?.comment_content}
                </p>
              </div>
            )}
            <div className="mb-6">
              <p className="text-gray-700 dark:text-gray-200 font-medium text-sm">
                {tt("yourReply")}
              </p>
              <textarea
                value={replyMessage}
                onChange={(e) => onReplyChange(e.target.value)}
                className="w-full h-32 sm:h-36 p-3 sm:p-4 mt- seta1 text-sm sm:text-base text-gray-600 dark:text-gray-200 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all duration-200 resize-none"
                placeholder={tt("replyPlaceholder")}
                disabled={isLoadingReply} // Disable textarea during loading
              />
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={onClose}
                className="px-5 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-200"
                disabled={isLoadingReply} // Disable Cancel button during loading
              >
                {tt("cancel")}
              </button>
              <button
                onClick={onSendReply}
                className={`px-5 py-2 rounded-xl font-medium transition-colors duration-200 flex items-center gap-2 ${
                  isLoadingReply
                    ? "bg-blue-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700 text-white"
                }`}
                disabled={isLoadingReply} // Disable Send Reply button during loading
              >
                {isLoadingReply ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                    {tt("sending")}
                  </>
                ) : (
                  tt("sendReply")
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ReviewModal;
