import React, { useState, useRef, useEffect } from "react";
import ChatHeader from "./ChatHeader";
import ChatContent from "./ChatContent";
import ChatSend from "./ChatSend";
import { FiX } from "react-icons/fi";
import { useSelector } from "react-redux";
import socket, {
  sendMessage,
  onNewMessage,
  joinChatRoom,
} from "../../../socket/index.js";
import { getAllMessage } from "../../../config/api.jsx";

const ChatConversation = ({ onClose, onBack }) => {
  const [messages, setMessages] = useState([]);
  console.log("🚀 ~ ChatConversation ~ messages:", messages);
  const [messageInput, setMessageInput] = useState("");
  const [selectedImages, setSelectedImages] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const userId = useSelector((state) => state.account?.user?._id);

  const handleImageUpload = (urls = []) => {
    setSelectedImages((prev) => [...prev, ...urls]);
  };

  const handleDeleteImage = (indexToRemove) => {
    setSelectedImages((prev) =>
      prev.filter((_, index) => index !== indexToRemove)
    );
  };

  const handleSendMessage = () => {
    if (!messageInput.trim() && selectedImages.length === 0) return;

    const message = {
      roomId: userId,
      senderId: userId,
      content: messageInput.trim(),
      messageType: selectedImages.length > 0 ? "image" : "text",
      imageUrl: selectedImages.length > 0 ? selectedImages : null,
    };

    console.log("Tin nhắn được gửi:", {
      content: message.content,
      imageUrl: message.imageUrl,
      messageType: message.messageType,
      roomId: message.roomId,
      senderId: message.senderId,
    });

    sendMessage(message);

    setMessageInput("");
    setSelectedImages([]);
  };

  const handleFetchMessages = async () => {
    const response = await getAllMessage({ roomId: userId });
    setMessages(response.metadata);
  };

  useEffect(() => {
    const scrollToBottom = () => {
      if (messagesEndRef.current) {
        const scrollContainer = messagesEndRef.current.parentElement;
        if (scrollContainer.scrollHeight > scrollContainer.clientHeight) {
          messagesEndRef.current.scrollIntoView({ behavior: "auto" });
          scrollContainer.scrollTop = scrollContainer.scrollHeight;
        }
      }
    };
    const timer = setTimeout(scrollToBottom, 100);
    return () => clearTimeout(timer);
  }, [messages, selectedImages]);

  const joinedRef = useRef(false);

  useEffect(() => {
    console.log("Set up newMessage listener");
    if (!userId || joinedRef.current) return;
    console.log("Joining chat room :>>>");
    joinChatRoom(userId);
    handleFetchMessages();
    joinedRef.current = true;
  }, [userId]);

  useEffect(() => {
    const handleNewMessage = (newMsg) => {
      setMessages((prev) => [...prev, newMsg]);
    };

    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("newMessage", handleNewMessage);
    };
  }, []);

  return (
    <div className="flex flex-col h-full overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-b from-blue-50 via-white to-white shadow-2xl dark:border-slate-700 dark:bg-gradient-to-b dark:from-slate-900 dark:via-slate-900 dark:to-slate-950">
      <ChatHeader onClose={onClose} onBack={onBack} />
      <ChatContent
        messages={messages}
        messagesEndRef={messagesEndRef}
        onImageClick={setSelectedImage}
      />
      <ChatSend
        messageInput={messageInput}
        setMessageInput={setMessageInput}
        selectedImages={selectedImages}
        handleImageUpload={handleImageUpload}
        handleDeleteImage={handleDeleteImage}
        handleSendMessage={handleSendMessage}
        fileInputRef={fileInputRef}
      />
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-[200]"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-full max-h-full">
            <img
              src={selectedImage}
              alt="Full-size image"
              className="max-w-full max-h-full object-contain rounded-xl"
              onError={(e) => {
                e.target.src = "https://via.placeholder.com/240?text=Error";
              }}
            />
            <button
              aria-label="Close image"
              className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600"
              onClick={() => setSelectedImage(null)}
            >
              <FiX size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatConversation;
