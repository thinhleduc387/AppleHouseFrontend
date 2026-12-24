import { useState, memo } from "react";
import { useTranslation } from "react-i18next";

const ChatInput = ({ onSendMessage }) => {
  const { t } = useTranslation("chatBot");
  const [message, setMessage] = useState("");

  const sendMessage = () => {
    if (!message.trim()) return;
    onSendMessage(message);
    setMessage("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="p-4 border-t border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 transition-colors duration-300">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="flex-1 relative">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDownCapture={handleKeyDown}
            placeholder={t("inputPlaceholder")}
            maxLength={1000}
            className="w-full max-h-32 resize-none border border-gray-300 dark:border-gray-600 rounded-2xl px-4 py-2 pb-6 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-400 transition-colors duration-300"
            rows={2}
          />
          <div className="absolute bottom-2 right-3 text-xs text-gray-400 dark:text-gray-500 pointer-events-none">
            {message.length}/1000
          </div>
        </div>
        <button
          type="submit"
          className="self-center h-10 text-white bg-blue-500 dark:bg-blue-500 px-4 py-2 rounded-full hover:bg-blue-600 dark:hover:bg-blue-600 transition-colors duration-300"
        >
          {t("sendButton")}
        </button>
      </form>
      <div className="text-center text-xs text-gray-500 dark:text-gray-400 mt-2">
        {t("aiDisclaimer")}
      </div>
    </div>
  );
};

export default memo(ChatInput);
