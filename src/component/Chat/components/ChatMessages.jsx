import { useEffect, useRef, memo } from "react";
import { useDispatch } from "react-redux";
import {
  openExpand,
  setCurentSuggestedProducts,
} from "../../../redux/slices/chatBotSlice";
import { useTranslation } from "react-i18next";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const ChatMessages = ({ messages, isLoading }) => {
  const { t } = useTranslation("chatBot");
  const messagesEndRef = useRef(null);
  const dispatch = useDispatch();
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  const MAX_VISIBLE_PRODUCTS = 2;

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto p-4 bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <div className="space-y-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex items-start gap-2 ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {message.role !== "user" && (
              <img
                src="/chatbot.png"
                alt="AI"
                className="w-8 h-8 flex-shrink-0"
              />
            )}
            <div
              className={`rounded-lg p-3 max-w-[70%] shadow-sm dark:shadow-gray-700 ${
                message.role === "user"
                  ? "bg-blue-500 dark:bg-blue-500 text-white"
                  : "bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
              } transition-colors duration-300`}
            >
              <div className="break-words prose prose-sm dark:prose-invert max-w-none">
                {message.role === "user" ? (
                  <div className="text-white">{message.content}</div>
                ) : (
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      // Headings
                      h1: ({ node, ...props }) => (
                        <h1
                          className="text-2xl font-bold mb-3 mt-4 text-gray-900 dark:text-gray-100"
                          {...props}
                        />
                      ),
                      h2: ({ node, ...props }) => (
                        <h2
                          className="text-xl font-bold mb-2 mt-3 text-gray-900 dark:text-gray-100"
                          {...props}
                        />
                      ),
                      h3: ({ node, ...props }) => (
                        <h3
                          className="text-lg font-semibold mb-2 mt-2 text-gray-800 dark:text-gray-200"
                          {...props}
                        />
                      ),
                      // Paragraphs
                      p: ({ node, ...props }) => (
                        <p
                          className="mb-2 leading-relaxed text-gray-700 dark:text-gray-300"
                          {...props}
                        />
                      ),
                      // Lists
                      ul: ({ node, ...props }) => (
                        <ul
                          className="list-disc list-inside mb-2 space-y-1 text-gray-700 dark:text-gray-300"
                          {...props}
                        />
                      ),
                      ol: ({ node, ...props }) => (
                        <ol
                          className="list-decimal list-inside mb-2 space-y-1 text-gray-700 dark:text-gray-300"
                          {...props}
                        />
                      ),
                      li: ({ node, ...props }) => (
                        <li
                          className="ml-2 text-gray-700 dark:text-gray-300"
                          {...props}
                        />
                      ),
                      // Strong/Bold
                      strong: ({ node, ...props }) => (
                        <strong
                          className="font-bold text-gray-900 dark:text-gray-100"
                          {...props}
                        />
                      ),
                      // Emphasis/Italic
                      em: ({ node, ...props }) => (
                        <em
                          className="italic text-gray-800 dark:text-gray-200"
                          {...props}
                        />
                      ),
                      // Links
                      a: ({ node, ...props }) => (
                        <a
                          className="text-blue-600 dark:text-blue-400 hover:underline"
                          target="_blank"
                          rel="noopener noreferrer"
                          {...props}
                        />
                      ),
                      // Code
                      code: ({ node, inline, ...props }) =>
                        inline ? (
                          <code
                            className="bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded text-sm font-mono text-gray-800 dark:text-gray-200"
                            {...props}
                          />
                        ) : (
                          <code
                            className="block bg-gray-100 dark:bg-gray-700 p-3 rounded-lg text-sm font-mono overflow-x-auto text-gray-800 dark:text-gray-200"
                            {...props}
                          />
                        ),
                      // Blockquote
                      blockquote: ({ node, ...props }) => (
                        <blockquote
                          className="border-l-4 border-gray-300 dark:border-gray-600 pl-4 italic my-2 text-gray-600 dark:text-gray-400"
                          {...props}
                        />
                      ),
                      // Table
                      table: ({ node, ...props }) => (
                        <div className="overflow-x-auto my-2">
                          <table
                            className="min-w-full border-collapse border border-gray-300 dark:border-gray-600"
                            {...props}
                          />
                        </div>
                      ),
                      thead: ({ node, ...props }) => (
                        <thead
                          className="bg-gray-100 dark:bg-gray-700"
                          {...props}
                        />
                      ),
                      th: ({ node, ...props }) => (
                        <th
                          className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-left font-semibold text-gray-900 dark:text-gray-100"
                          {...props}
                        />
                      ),
                      td: ({ node, ...props }) => (
                        <td
                          className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-gray-700 dark:text-gray-300"
                          {...props}
                        />
                      ),
                      // Horizontal rule
                      hr: ({ node, ...props }) => (
                        <hr
                          className="my-4 border-gray-300 dark:border-gray-600"
                          {...props}
                        />
                      ),
                    }}
                  >
                    {message.content}
                  </ReactMarkdown>
                )}
              </div>
              <div>
                {message?.suggested_products?.length > 0 && (
                  <div className="mt-2 w-full">
                    <div
                      className="flex items-center gap-2 overflow-x-auto scrollbar-hide bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 cursor-pointer rounded-md p-[10px] transition-colors duration-300"
                      onClick={() => {
                        dispatch(openExpand());
                        dispatch(
                          setCurentSuggestedProducts(
                            message?.suggested_products
                          )
                        );
                      }}
                    >
                      {message.suggested_products
                        .slice(0, MAX_VISIBLE_PRODUCTS)
                        .map((product) => (
                          <div
                            key={product.id}
                            className="flex-shrink-0 w-16 h-16 rounded-lg flex items-center justify-center border border-gray-200 dark:border-gray-600"
                          >
                            <img
                              src={product.thumbnail}
                              alt={product.name}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          </div>
                        ))}
                      {message.suggested_products.length >
                        MAX_VISIBLE_PRODUCTS && (
                        <div className="flex-shrink-0 w-16 h-16 rounded-lg flex items-center justify-center border border-gray-200 dark:border-gray-600">
                          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            +
                            {message.suggested_products.length -
                              MAX_VISIBLE_PRODUCTS}
                          </span>
                        </div>
                      )}
                      <div className="flex-shrink-0 rounded-lg flex items-center justify-center">
                        <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {t("viewProducts")}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-start gap-2 justify-start">
            <img
              src="/chatbot.png"
              alt="AI"
              className="w-8 h-8 flex-shrink-0"
            />
            <div className="rounded-lg p-3 max-w-[70%] shadow-sm dark:shadow-gray-700 bg-white dark:bg-gray-800 transition-colors duration-300">
              <div className="flex items-center space-x-1">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce"></div>
                  <div
                    className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce"
                    style={{ animationDelay: "0.1s" }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  ></div>
                </div>
                <span className="text-gray-500 dark:text-gray-400 text-sm ml-2">
                  {t("aiProcessing")}
                </span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>
    </div>
  );
};

export default memo(ChatMessages);
