import { motion } from "framer-motion";
import { FiFeather } from "react-icons/fi";

export default function ChatBubble({ text, sender }) {
  const isUser = sender === "user";

  return (
    <motion.div
      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div
        className={`px-5 py-3 rounded-3xl max-w-[85%] relative shadow-lg break-words overflow-hidden ${
          isUser
            ? "bg-gradient-to-br from-indigo-700 to-blue-800 text-indigo-50 rounded-br-none"
            : "bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-bl-none"
        }`}
      >
        <p className="whitespace-pre-wrap word-break break-word">
          {text}
        </p>
        {!isUser && (
          <div className="absolute -left-2 -top-2 bg-emerald-500 rounded-full p-1 shadow-md">
            <FiFeather className="text-emerald-800" size={14} />
          </div>
        )}
      </div>
    </motion.div>
  );
}