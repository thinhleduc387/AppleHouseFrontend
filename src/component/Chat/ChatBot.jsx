import { useEffect, memo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import ChatMessages from "./components/ChatMessages";
import ChatInput from "./components/ChatInput";
import ProductSection from "./components/ProductSection";
import ChatHeader from "./components/ChatHeader";
import { getChatBotResponseV2 } from "../../config/api";
import {
  toggleChat,
  toggleExpand,
  closeChat as closeChatBot,
  addMessage,
  setLoading,
  setMessages,
} from "../../redux/slices/chatBotSlice";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import useMediaQuery from "../../utils/useMediaQuery";
import { closeChat as closeChatUser } from "../../redux/slices/chatUserSlice";

const STORAGE_KEY = "chat_history";

const ChatBot = () => {
  const { t } = useTranslation("chatBot");
  const dispatch = useDispatch();
  const [showClearModal, setShowClearModal] = useState(false);
  const { isChatOpen, isExpanded, messages, isLoading, isHidden, productIds } =
    useSelector((state) => state.chatBot);
  const isMobileView = useMediaQuery("(max-width: 1023px)");
  const isChatUserOpen = useSelector((state) => state.chatUser.isChatOpen);
  const shouldUseFullScreenLayout = isExpanded || isMobileView;
  const shouldHideChatBot = isHidden || isChatUserOpen;
  const fullscreenPanelClass =
    "fixed inset-0 z-[100] flex flex-col overflow-hidden bg-white dark:bg-gray-800 shadow-2xl dark:shadow-gray-900 transition-all duration-300";
  const desktopPanelClass =
    "absolute bottom-24 right-full mr-3 z-[210] flex h-[72vh] w-[80vw] max-w-[460px] flex-col rounded-xl bg-white dark:bg-gray-800 shadow-xl dark:shadow-gray-900 transition-all duration-300 overflow-hidden";
  useEffect(() => {
    const savedHistory = localStorage.getItem(STORAGE_KEY);
    if (savedHistory) {
      try {
        const parsedHistory = JSON.parse(savedHistory);
        if (Array.isArray(parsedHistory) && parsedHistory.length > 0) {
          dispatch(setMessages(parsedHistory));
        } else {
          const defaultMessage = {
            role: "assistant",
            content: t("welcomeMessage"),
          };
          dispatch(setMessages([defaultMessage]));
        }
      } catch (error) {
        console.error("Error parsing chat history:", error);
        const defaultMessage = {
          role: "assistant",
          content: t("welcomeMessage"),
        };
        dispatch(setMessages([defaultMessage]));
      }
    } else {
      const defaultMessage = {
        role: "assistant",
        content: t("welcomeMessage"),
      };
      dispatch(setMessages([defaultMessage]));
    }
  }, [dispatch, t]);

  useEffect(() => {
    const limitedMessages = messages.slice(-100);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(limitedMessages));
    } catch (error) {
      console.error("Error saving chat history:", error);
      if (error.name === "QuotaExceededError") {
        const reducedMessages = messages.slice(-50);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(reducedMessages));
      }
    }
  }, [messages]);

  const callApiChat = async (message) => {
    try {
      const chatHistory = messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      const payload = {
        query: message,
        chat_history: chatHistory,
      };

      let response = await getChatBotResponseV2(payload);
      response = response.metadata;
      return response;
    } catch (error) {
      console.error("Chat error:", error);
      if (
        error.response?.status === 401 &&
        error.response?.data?.message?.includes("Unauthorized")
      ) {
        toast.error(t("sessionExpired"));
      } else {
        toast.error(error.response?.data?.message || t("errorChat"));
      }
      throw error;
    }
  };

  const handleClearHistory = () => {
    setShowClearModal(true);
  };

  const confirmClearHistory = () => {
    const defaultMessage = {
      role: "assistant",
      content: t("welcomeMessage"),
    };
    dispatch(setMessages([defaultMessage]));
    localStorage.removeItem(STORAGE_KEY);
    toast.success(t("historyClearedSuccess"));
    setShowClearModal(false);
  };

  const handleSendMessage = async (message) => {
    try {
      dispatch(setLoading(true));
      const userMessage = {
        role: "user",
        content: message,
      };
      dispatch(addMessage(userMessage));

      const response = await callApiChat(message);

      const botMessage = {
        role: "assistant",
        content: response?.response || t("errorMessage"),
        suggested_products: response?.suggested_products
          ? response?.suggested_products
          : [],
      };
      dispatch(addMessage(botMessage));
    } catch (error) {
      dispatch(
        addMessage({
          role: "assistant",
          content: t("errorMessage"),
        })
      );
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="relative flex flex-col items-center">
      {showClearModal && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-md mx-4 transform transition-all">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
              {t("confirmClearHistory")}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {t("clearHistoryWarning")}
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowClearModal(false)}
                className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-300"
              >
                {t("cancel")}
              </button>
              <button
                onClick={confirmClearHistory}
                className="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors duration-300"
              >
                {t("delete")}
              </button>
            </div>
          </div>
        </div>
      )}
      {!shouldHideChatBot && (
        <>
          <button
            onClick={() => {
              if (!isChatOpen) {
                dispatch(closeChatUser());
              }
              dispatch(toggleChat());
            }}
            className="bg-white rounded-full p-2 md:p-3 shadow-lg transition-colors duration-300 z-50"
          >
            <img
              src="/chatbot.png"
              alt="AI Chat"
              className="w-[42px] h-[42px] md:w-[50px] md:h-[50px]"
            />
          </button>

          {isChatOpen && (
            <>
              {isMobileView && (
                <div
                  className="fixed inset-0 z-[90] bg-black/40 backdrop-blur-sm lg:hidden"
                  onClick={() => dispatch(closeChatBot())}
                />
              )}
              <div
                className={`${
                  shouldUseFullScreenLayout
                    ? fullscreenPanelClass
                    : desktopPanelClass
                } transition-colors duration-300`}
              >
                <ChatHeader
                  onExpand={() => dispatch(toggleExpand())}
                  onClose={() => dispatch(closeChatBot())}
                  onClearHistory={handleClearHistory}
                />
                <div className="flex flex-1 overflow-hidden">
                  <div
                    className={`flex flex-col ${
                      isExpanded ? "w-full md:w-1/2" : "w-full"
                    }`}
                  >
                    <ChatMessages messages={messages} isLoading={isLoading} />
                    <ChatInput onSendMessage={handleSendMessage} />
                  </div>
                  {isExpanded && (
                    <div className="hidden md:block md:w-1/2">
                      <ProductSection />
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default memo(ChatBot);
