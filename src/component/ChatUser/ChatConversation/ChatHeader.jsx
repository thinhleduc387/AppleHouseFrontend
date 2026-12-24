import { FiX } from "react-icons/fi";

const ChatHeader = ({ onClose }) => {
  return (
    <div className="flex items-center gap-3 px-4 py-3 border-b border-blue-200 bg-gradient-to-r from-blue-600 to-teal-500 text-white shadow-lg">
      <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center border border-white/40 shadow-inner">
        <img
          alt="User profile picture, gray circle with user icon"
          className="w-6 h-6 rounded-full"
          src="https://static.vecteezy.com/system/resources/thumbnails/019/194/935/small_2x/global-admin-icon-color-outline-vector.jpg"
          width="24"
          height="24"
        />
      </div>
      <div className="flex flex-col leading-tight">
        <div className="text-white text-base font-medium tracking-tight">Admin</div>
        <div className="text-blue-100 text-xs">Online</div>
      </div>
      <div className="ml-auto flex items-center gap-4 text-white text-lg">
        <button
          aria-label="Close"
          className="focus:outline-none rounded-full bg-white/20 p-1.5 hover:bg-white/30"
          onClick={onClose}
        >
          <FiX />
        </button>
      </div>
    </div>
  );
};

export default ChatHeader;
