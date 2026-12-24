import React, { useState, useRef, useEffect } from "react";
import {
  FiSearch,
  FiArrowLeft,
  FiX,
  FiImage,
  FiSend,
  FiCheckCircle,
} from "react-icons/fi";
import { useOutletContext } from "react-router-dom";
import {
  getAllChatRoom,
  getAllMessage,
  getImageLink,
} from "../../../config/api";
import Loading from "../../../component/Loading";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import socket, {
  joinChatRoom,
  onNewMessage,
  sendMessage,
} from "../../../socket";

const ChatPage = () => {
  const { t } = useTranslation("chat");
  const { headerHeight, mainPadding } = useOutletContext();
  const padding =
    window.innerWidth >= 1536
      ? mainPadding["2xl"]
      : window.innerWidth >= 768
      ? mainPadding.md
      : mainPadding.sm;
  const currentUserId = useSelector((state) => state.account?.user?._id);
  const currentUserRole = useSelector((state) => state.account?.user?.usr_role);
  const [messageInput, setMessageInput] = useState("");
  const [messages, setMessages] = useState([]);
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const uploadAreaRef = useRef(null);
  const headerRef = useRef(null);
  const inputAreaRef = useRef(null);
  const [selectedImages, setSelectedImages] = useState([]);
  const [showUploadArea, setShowUploadArea] = useState(false);
  const [imageUrls, setImageUrls] = useState("");
  const [urlError, setUrlError] = useState("");
  const [invalidUrls, setInvalidUrls] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isLoadingRooms, setIsLoadingRooms] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [chatRooms, setChatRooms] = useState([]);
  const [selectedChatRoom, SetSelectedChatRoom] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [showSidebar, setShowSidebar] = useState(true);
  // Đo chiều cao Header và Input Area
  const [chatHeaderHeight, setChatHeaderHeight] = useState(72);
  const [inputAreaHeight, setInputAreaHeight] = useState(56);

  useEffect(() => {
    if (headerRef.current) {
      setChatHeaderHeight(headerRef.current.offsetHeight);
    }
    if (inputAreaRef.current) {
      setInputAreaHeight(inputAreaRef.current.offsetHeight);
    }
  }, [showUploadArea, selectedImages]);

  // Điều chỉnh chiều cao textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const adjustHeight = () => {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 144)}px`;
    };
    textarea.addEventListener("input", adjustHeight);
    adjustHeight();
    return () => textarea.removeEventListener("input", adjustHeight);
  }, [messageInput]);

  // Đóng Upload Area khi nhấn ra ngoài
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        uploadAreaRef.current &&
        !uploadAreaRef.current.contains(event.target)
      ) {
        setShowUploadArea(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Tự động cuộn đến tin nhắn mới nhất
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, selectedImages]);

  // Kiểm tra URL hợp lệ
  const isValidImageUrl = (url) => {
    const imageExtensions = [".jpg", ".jpeg", ".png", ".gif", ".webp"];
    try {
      const urlObj = new URL(url);
      return imageExtensions.some((ext) =>
        urlObj.pathname.toLowerCase().endsWith(ext)
      );
    } catch {
      return false;
    }
  };

  // Xử lý thêm URL ảnh
  const handleUrlUpload = () => {
    if (!imageUrls.trim()) {
      setUrlError(t("error.urlRequired"));
      setInvalidUrls([]);
      return;
    }

    const urls = imageUrls.split("\n").filter((url) => url.trim());
    const invalidUrls = urls.filter((url) => !isValidImageUrl(url));

    if (invalidUrls.length > 0) {
      setUrlError(t("error.invalidUrl"));
      setInvalidUrls(invalidUrls);
      return;
    }

    setSelectedImages((prev) => [...prev, ...urls]);
    setImageUrls("");
    setShowUploadArea(false);
    setUrlError("");
    setInvalidUrls([]);
  };

  // Xử lý xóa ảnh
  const handleDeleteImage = (index) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Xử lý upload ảnh với getImageLink
  const handleImageUpload = async (e, urlList = []) => {
    setIsUploadingImage(true);
    let newImages = [...selectedImages];

    try {
      // Xử lý file từ máy tính
      if (e.target.files && e.target.files.length > 0) {
        const files = Array.from(e.target.files);
        const responses = await Promise.all(
          files.map(async (file) => {
            const formData = new FormData();
            formData.append("file", file);
            const response = await getImageLink(formData);
            return response.metadata.image_url;
          })
        );
        newImages = [...newImages, ...responses];
      }

      // Xử lý URL trực tiếp
      if (urlList.length > 0) {
        newImages = [...newImages, ...urlList];
      }

      // Cập nhật selectedImages
      setSelectedImages(newImages);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      console.error("Error uploading images:", error);
      setUrlError(t("error.uploadFailed"));
    } finally {
      setIsUploadingImage(false);
    }
  };

  const formatTime = (timestamp) => {
    const now = new Date();
    const messageTime = new Date(timestamp);
    const diffMs = now - messageTime;
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMinutes < 60)
      return diffMinutes === 0
        ? t("time.justNow")
        : t("time.minutesAgo", { count: diffMinutes });
    if (diffHours < 24)
      return t("time.hoursAgo", {
        count: diffHours,
        defaultValue: `${diffHours} hours ago`,
      });
    return t("time.daysAgo", {
        count: diffDays,
        defaultValue: `${diffDays} days ago`,
      });
  };

  const handleSelectChat = async (chat) => {
    SetSelectedChatRoom(chat);
    setIsLoadingMessages(true);
    joinChatRoom(chat?.customer?._id);
    if (window.innerWidth < 768) {
      setShowSidebar(false);
    }
  };

  const handleSendMessage = async () => {
    if (
      (!messageInput.trim() && selectedImages.length === 0) ||
      isSendingMessage
    )
      return;

    setIsSendingMessage(true);
    try {
      const message = {
        roomId: selectedChatRoom?.customer?._id,
        senderId: currentUserId,
        content: messageInput.trim(),
        messageType: selectedImages.length > 0 ? "image" : "text",
        imageUrl: selectedImages.length > 0 ? selectedImages : null,
      };

      sendMessage(message);

      setMessageInput("");
      setSelectedImages([]);
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setIsSendingMessage(false);
    }
  };

  const handleFetchAllChatRoom = async () => {
    setIsLoadingRooms(true);
    try {
      const response = await getAllChatRoom();
      setChatRooms(response.metadata);
    } catch (error) {
      console.error("Error fetching chat rooms:", error);
    } finally {
      setIsLoadingRooms(false);
    }
  };

  useEffect(() => {
    handleFetchAllChatRoom();
  }, []);

  const getAllMessagesInChatRoom = async () => {
    if (!selectedChatRoom?.customer?._id) return;

    setIsLoadingMessages(true);
    try {
      const response = await getAllMessage({
        roomId: selectedChatRoom?.customer?._id,
      });
      setMessages(response.metadata);
    } catch (error) {
      console.error("Error fetching messages:", error);
    } finally {
      setIsLoadingMessages(false);
    }
  };

  useEffect(() => {
    getAllMessagesInChatRoom();
  }, [selectedChatRoom]);

  const handleTextareaKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  useEffect(() => {
    onNewMessage((message) => {
      setMessages((prev) => [...prev, message]);
    });

    return () => {
      socket.off("newMessage");
    };
  }, [selectedChatRoom]);

  // Lọc danh sách chat rooms theo search query
  const filteredChatRooms = chatRooms.filter((chat) =>
    chat.customer.usr_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div
      className="flex h-full theme-surface overflow-hidden relative"
      style={{
        height: `calc(100vh - ${headerHeight}px - ${padding * 2}px)`,
      }}
    >
      {/* Chat List - Responsive Sidebar */}
      <div
        className={`${
          showSidebar ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 transition-transform duration-300 w-full md:w-[320px] lg:w-[380px] theme-card shadow-xl flex flex-col border-r theme-border absolute md:relative h-full z-20`}
      >
        {/* Header với role indicator */}
        <div className="px-3 sm:px-4 py-3 sm:py-4 border-b border-blue-100 dark:border-blue-900/40 bg-gradient-to-r from-blue-600 to-blue-700">
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <h2 className="text-white font-semibold text-base sm:text-lg">
              {t("title")}
            </h2>
            <span className="px-2 sm:px-3 py-0.5 sm:py-1 bg-blue-500/30 text-white text-[10px] sm:text-xs rounded-full font-medium backdrop-blur-sm">
              {currentUserRole === "ADMIN" ? "Admin" : t("support", "Support")}
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 bg-white/10 backdrop-blur-sm rounded-lg sm:rounded-xl px-3 sm:px-4 py-2 sm:py-3 border border-white/20">
            <FiSearch className="text-white/80 text-lg sm:text-xl flex-shrink-0" />
            <input
              className="flex-1 bg-transparent text-sm sm:text-base text-white placeholder-white/60 focus:outline-none min-w-0"
              placeholder={t("search")}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Chat rooms list */}
        <div className="flex-1 overflow-y-auto px-2 sm:px-3 py-2 sm:py-3 space-y-1 scrollbar-thin scrollbar-thumb-blue-400 scrollbar-track-blue-50 chat-scroll">
          {isLoadingRooms ? (
            <div className="flex flex-col items-center justify-center h-full gap-3">
              <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-200 border-t-blue-600"></div>
              <p className="text-gray-500 dark:text-gray-300 text-sm">
                {t("loadingRooms")}
              </p>
            </div>
          ) : filteredChatRooms.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-2 text-center px-4">
              <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
                <FiSearch className="text-blue-400 text-2xl" />
              </div>
              <p className="text-gray-600 font-medium">
                {t("noConversation")}
              </p>
              <p className="text-gray-400 dark:text-gray-300 text-sm">
                {t("tryAnotherKeyword")}
              </p>
            </div>
          ) : (
            filteredChatRooms.map((chat) => (
              <div
                key={chat._id}
                className={`flex items-center gap-2 sm:gap-3 md:gap-4 p-2 sm:p-3 rounded-lg sm:rounded-xl cursor-pointer transition-all duration-200 ${
                  selectedChatRoom._id === chat._id
                    ? "bg-gradient-to-r from-blue-500 to-blue-600 shadow-lg shadow-blue-200 text-white"
                    : "hover:bg-blue-50 hover:shadow-md"
                }`}
                onClick={() => handleSelectChat(chat)}
              >
                <div className="relative flex-shrink-0">
                  <img
                    alt={`Avatar of ${chat.customer.usr_name}`}
                    className="w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 rounded-full ring-2 ring-white shadow-md object-cover"
                    src={chat.customer.usr_avatar}
                    width="48"
                    height="48"
                  />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 sm:w-3 sm:h-3 md:w-3.5 md:h-3.5 bg-green-400 rounded-full border-2 border-white"></span>
                </div>
                <div className="flex-1 flex flex-col min-w-0">
                  <div
                    className={`text-sm sm:text-base font-semibold truncate ${
                      selectedChatRoom._id === chat._id
                        ? "text-white"
                        : "text-gray-800"
                    }`}
                  >
                    {chat.customer.usr_name}
                  </div>
                  <div
                    className={`text-xs sm:text-sm truncate ${
                      selectedChatRoom._id === chat._id
                        ? "text-blue-100"
                        : "text-gray-500"
                    }`}
                  >
                    {chat?.lastMessage?.sender === currentUserId
                      ? `${t("you")}: `
                      : ""}
                    {chat?.lastMessage?.content
                      ? chat?.lastMessage?.content
                      : t("sentImage")}
                  </div>
                </div>
                <div
                  className={`text-[10px] sm:text-xs flex-shrink-0 ${
                    selectedChatRoom._id === chat._id
                      ? "text-blue-100"
                      : "text-gray-400"
                  }`}
                >
                  {formatTime(chat?.lastMessage?.createdAt)}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat Conversation */}
      {!selectedChatRoom?.customer?._id ? (
        <div className="flex-1 flex flex-col justify-center items-center theme-card bg-gradient-to-br from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
          <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center mb-6 shadow-lg">
            <FiSend className="text-blue-600 text-5xl" />
          </div>
          <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">
            {t("welcome")}
          </h3>
          <p className="text-gray-500 dark:text-gray-300 text-center max-w-md px-4">
            {t("welcomeHint")}
          </p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col theme-card shadow-inner">
          {/* Header */}
          <div
            ref={headerRef}
            className="flex items-center gap-2 sm:gap-3 md:gap-4 px-3 sm:px-4 md:px-6 py-3 sm:py-4 border-b border-blue-100 dark:border-blue-900/40 shrink-0 bg-gradient-to-r from-blue-600 to-blue-700 shadow-md"
          >
            <button
              aria-label="Back"
              className="text-white md:hidden hover:bg-blue-500/30 p-2 rounded-lg transition-colors flex-shrink-0"
              onClick={() => setShowSidebar(true)}
            >
              <FiArrowLeft size={20} />
            </button>
            <div className="relative flex-shrink-0">
              <img
                alt="User profile picture"
                className="w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 rounded-full ring-2 ring-white shadow-lg object-cover"
                src={selectedChatRoom?.customer?.usr_avatar}
                width="48"
                height="48"
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 sm:w-3 sm:h-3 md:w-3.5 md:h-3.5 bg-green-400 rounded-full border-2 border-white"></span>
            </div>
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-white text-sm sm:text-base font-semibold truncate">
                {selectedChatRoom?.customer?.usr_name}
              </span>
              <span className="text-blue-100 text-xs sm:text-sm flex items-center gap-1">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-400 rounded-full animate-pulse"></span>
                <span className="hidden sm:inline">{t("active")}</span>
                <span className="sm:hidden">{t("online")}</span>
              </span>
            </div>
          </div>

          {/* Messages Area */}
          <div
            className="flex-1 overflow-y-auto px-3 sm:px-4 md:px-6 py-3 sm:py-4 md:py-6 space-y-2 sm:space-y-3 md:space-y-4 bg-gradient-to-b from-blue-50/30 to-transparent dark:from-gray-900 dark:to-gray-900 chat-scroll"
            style={{
              maxHeight: `calc(100% - ${chatHeaderHeight}px - ${inputAreaHeight}px)`,
            }}
          >
            {isLoadingMessages ? (
              <div className="flex flex-col items-center justify-center h-full gap-3">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600"></div>
                <p className="text-gray-500 dark:text-gray-300 text-sm">
                {t("loadingMessages")}
                </p>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-2">
                <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center">
                  <FiSend className="text-blue-400 text-3xl" />
                </div>
                <p className="text-gray-600 dark:text-gray-200 font-medium">
                  {t("noMessages")}
                </p>
                <p className="text-gray-400 dark:text-gray-300 text-sm">
                  {t("startChatHint")}
                </p>
              </div>
            ) : (
              messages.map((message, index) => (
                <div
                  key={message.id || index}
                  className={`flex ${
                    message.sender === currentUserId
                      ? "justify-end"
                      : "justify-start"
                  } animate-fadeIn`}
                >
                  {message.messageType === "text" ? (
                    <div
                      className={`max-w-[85%] sm:max-w-[75%] md:max-w-[70%] break-words whitespace-pre-line shadow-md transition-all duration-200 hover:shadow-lg ${
                        message.sender === currentUserId
                          ? "bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl rounded-br-none ml-2 sm:ml-4 text-white"
                          : "theme-card rounded-2xl rounded-bl-none mr-2 sm:mr-4 text-gray-800 dark:text-gray-100 border border-blue-100 dark:border-gray-800"
                      } px-3 sm:px-4 py-2 sm:py-3`}
                      style={
                        message.sender !== currentUserId
                          ? { width: "fit-content", minWidth: "56px" }
                          : {}
                      }
                    >
                      <div className="text-sm sm:text-base leading-relaxed">
                        {message.content}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1 sm:gap-2">
                      {message.imageUrl &&
                        message.imageUrl.length > 0 &&
                        message.imageUrl.map((url, imgIndex) => (
                          <div
                            key={imgIndex}
                            className={`relative group ${
                              message.sender === currentUserId
                                ? "ml-2 sm:ml-4"
                                : "mr-2 sm:mr-4"
                            }`}
                          >
                            <img
                              src={url}
                              alt={`Uploaded image ${imgIndex + 1}`}
            className="h-auto rounded-lg sm:rounded-xl cursor-pointer shadow-md hover:shadow-xl transition-all duration-200 border-2 border-blue-200 dark:border-gray-700"
                              style={{ maxHeight: "150px", maxWidth: "200px" }}
                              onClick={() => setSelectedImage(url)}
                              onError={(e) => {
                                e.target.src =
                                  "https://via.placeholder.com/160?text=Error";
                              }}
                            />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 rounded-lg sm:rounded-xl transition-all duration-200"></div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Section (Upload Area + Preview Area + Input) */}
          <div className="sticky bottom-0 theme-card shrink-0 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
            {/* Upload Area */}
            {showUploadArea && (
              <div
                className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 bg-gradient-to-r from-blue-50 to-blue-100/50 dark:from-gray-900 dark:to-gray-800 border-t border-blue-200 dark:border-gray-800"
                ref={uploadAreaRef}
              >
                <div className="max-w-full theme-card rounded-xl sm:rounded-2xl shadow-lg border theme-border p-3 sm:p-4">
                  <div className="flex flex-col gap-4">
                    <label
                      className="flex items-center gap-3 hover:bg-blue-50 dark:hover:bg-gray-800 cursor-pointer text-sm text-gray-700 dark:text-gray-200 p-3 rounded-xl transition-all duration-200 border border-transparent hover:border-blue-200 dark:hover:border-gray-700"
                      onClick={() => {
                        fileInputRef.current.click();
                        setShowUploadArea(false);
                      }}
                    >
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <FiImage className="text-blue-600 text-lg" />
                      </div>
                      <span className="font-medium">
                        {t("uploadFromDevice")}
                      </span>
                    </label>
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <FiImage className="text-blue-600 text-lg" />
                        </div>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                          {t("uploadFromUrl")}
                        </span>
                      </div>
                      {urlError && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-600 text-xs">
                          <p className="font-semibold mb-1">{urlError}</p>
                          {invalidUrls.length > 0 && (
                            <div className="pl-4 space-y-1">
                              {invalidUrls.map((url, index) => (
                                <div
                                  key={index}
                                  className="flex items-center gap-2"
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                  <span className="break-all">{url}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                      <textarea
                        placeholder={t("urlPlaceholder")}
                        value={imageUrls}
                        onChange={(e) => setImageUrls(e.target.value)}
                        className="w-full h-20 px-4 py-3 text-sm bg-blue-50 dark:bg-gray-900 border border-blue-200 dark:border-gray-700 rounded-xl text-gray-800 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-900 focus:border-transparent resize-none transition-all duration-200"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 rounded-lg text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-200"
                          onClick={() => setShowUploadArea(false)}
                        >
                          {t("cancel")}
                        </button>
                        <button
                          className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg text-sm font-medium hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-md hover:shadow-lg"
                          onClick={handleUrlUpload}
                        >
                          {t("addUrl")}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Image Preview Area with Loading */}
            {(selectedImages.length > 0 || isUploadingImage) && (
              <div className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 bg-gradient-to-r from-blue-50 to-blue-100/50 border-t border-blue-200">
                <div className="max-w-full bg-white rounded-xl sm:rounded-2xl shadow-lg border border-blue-200 p-3 sm:p-4">
                  <div className="flex gap-3 overflow-x-auto scrollbar-thin scrollbar-thumb-blue-400 scrollbar-track-blue-100 chat-scroll">
                    {selectedImages.map((image, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={image}
                          alt={`Preview image ${index + 1}`}
                          className="h-24 w-auto rounded-xl object-cover shadow-md border-2 border-blue-200 transition-all duration-200 group-hover:border-blue-400"
                          style={{ minWidth: "96px" }}
                          onError={(e) => {
                            e.target.src =
                              "https://via.placeholder.com/96?text=Error";
                          }}
                        />
                        <button
                          aria-label={`Remove image ${index + 1}`}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-2 text-sm hover:bg-red-600 transition-all duration-200 shadow-lg hover:scale-110"
                          onClick={() => handleDeleteImage(index)}
                        >
                          <FiX size={16} />
                        </button>
                      </div>
                    ))}
                  {isUploadingImage && (
                    <div className="h-24 w-24 rounded-xl bg-blue-100 flex flex-col items-center justify-center gap-2 border-2 border-dashed border-blue-400">
                      <div className="animate-spin rounded-full h-8 w-8 border-3 border-blue-200 border-t-blue-600"></div>
                      <span className="text-xs text-blue-600 font-medium">
                        {t("uploading")}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              </div>
            )}

            {/* Input */}
            <div
              ref={inputAreaRef}
              className="flex items-center gap-2 sm:gap-3 md:gap-4 px-3 sm:px-4 md:px-6 py-3 sm:py-4 theme-card border-t theme-border"
            >
              <input
                type="file"
                accept="image/*"
                multiple
                ref={fileInputRef}
                className="hidden"
                onChange={handleImageUpload}
              />
              <button
                aria-label="Image upload"
                className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-800 transition-all duration-200 hover:scale-110 flex-shrink-0"
                onClick={() => setShowUploadArea(!showUploadArea)}
                disabled={isUploadingImage}
              >
                <FiImage size={18} className="sm:w-5 sm:h-5" />
              </button>
              <textarea
                ref={textareaRef}
                className="flex-1 min-w-0 theme-muted border theme-border rounded-xl sm:rounded-2xl px-3 sm:px-4 md:px-5 py-2 sm:py-2.5 md:py-3 text-sm sm:text-base text-gray-800 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-900 focus:border-transparent resize-none transition-all duration-200"
                placeholder={t("placeholder")}
                rows="1"
                style={{ minHeight: "40px", maxHeight: "120px" }}
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyDown={handleTextareaKeyDown}
              ></textarea>
              <button
                aria-label="Send"
                className={`w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full transition-all duration-200 flex-shrink-0 ${
                  messageInput.trim() || selectedImages.length > 0
                    ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 hover:scale-110 shadow-lg"
                    : "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed"
                }`}
                onClick={handleSendMessage}
                disabled={
                  (!messageInput.trim() && selectedImages.length === 0) ||
                  isSendingMessage
                }
              >
                {isSendingMessage ? (
                  <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-2 border-white border-t-transparent"></div>
                ) : (
                  <FiSend size={18} className="sm:w-5 sm:h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Image Modal */}
          {selectedImage && (
            <div
              className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-[200] animate-fadeIn"
              onClick={() => setSelectedImage(null)}
            >
              <div className="relative max-w-[90vw] max-h-[90vh] animate-scaleIn">
                <img
                  src={selectedImage}
                  alt="Full-size image"
                  className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
                  onError={(e) => {
                    e.target.src = "https://via.placeholder.com/240?text=Error";
                  }}
                />
                <button
                  aria-label="Close image"
                  className="absolute -top-4 -right-4 bg-red-500 text-white rounded-full p-3 hover:bg-red-600 transition-all duration-200 shadow-xl hover:scale-110"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedImage(null);
                  }}
                >
                  <FiX size={24} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ChatPage;
