import { FiMessageSquare } from "react-icons/fi";
import ChatConversation from "../ChatUser/ChatConversation/ChatConversation";
import { useDispatch, useSelector } from "react-redux";
import { closeChat, toggleChat } from "../../redux/slices/chatUserSlice";
import { closeChat as closeChatBot } from "../../redux/slices/chatBotSlice";
import useMediaQuery from "../../utils/useMediaQuery";

const ChatUser = () => {
  const dispatch = useDispatch();
  const { isChatOpen, isHidden } = useSelector((state) => state.chatUser);
  const isChatBotOpen = useSelector((state) => state.chatBot.isChatOpen);
  const isMobileView = useMediaQuery("(max-width: 1023px)");
  const shouldHideChatUser = isHidden || isChatBotOpen;

  const toggleChatOC = () => {
    if (!isChatOpen) {
      dispatch(closeChatBot());
    }
    dispatch(toggleChat());
  };

  const handleCloseChat = () => {
    dispatch(closeChat());
  };

  const desktopPanelClass =
    "absolute bottom-24 right-full mr-3 z-[210] flex h-[72vh] w-[80vw] max-w-[460px] flex-col rounded-xl bg-white shadow-xl transition-all duration-300 overflow-hidden dark:bg-gray-900 dark:shadow-gray-900";
  const mobilePanelClass =
    "fixed inset-0 z-[200] flex h-full w-full flex-col rounded-[20px] border border-gray-200 bg-white shadow-2xl transition-all duration-300 overflow-hidden dark:border-gray-700 dark:bg-gray-900";

  return (
    <div className="relative flex flex-col items-center">
      {shouldHideChatUser || (
        <>
          <button
            onClick={toggleChatOC}
            className="bg-white rounded-full p-2 md:p-3 shadow-lg transition-all duration-300 z-50"
          >
            <FiMessageSquare className="w-[42px] h-[42px] md:w-[50px] md:h-[50px] text-blue-500" />
          </button>

          {isChatOpen && (
            <>
              {isMobileView && (
                <div
                  className="fixed inset-0 z-[190] bg-black/40 backdrop-blur-sm lg:hidden"
                  onClick={handleCloseChat}
                />
              )}
              <div
                className={`${
                  isMobileView ? mobilePanelClass : desktopPanelClass
                }`}
              >
                <ChatConversation onClose={handleCloseChat} />
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default ChatUser;
