import { useState, useRef, useEffect } from "react";
import axios from "axios";
import { FiSend, FiFeather } from "react-icons/fi";
import { motion } from "framer-motion";
import ChatBubble from './ChatBubble';

export default function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = { text: input, sender: "user" };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await axios.post("http://127.0.0.1:5000/chat", {
        question: input,
      });

      const botReply = {
        text: response.data.answer,
        sender: "bot",
      };

      setMessages((prev) => [...prev, botReply]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { text: "Oops, something went wrong. Please try again later.", sender: "bot" },
      ]);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-[100vw] bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 p-4 font-sans flex flex-col items-center">
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 left-10 opacity-20"
          animate={{
            y: [0, 15, 0],
            rotate: [0, 5, -5, 0]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <FiFeather className="text-blue-300" size={60} />
        </motion.div>

        <motion.div
          className="absolute bottom-40 right-20 opacity-15"
          animate={{
            y: [0, -20, 0],
            rotate: [0, -10, 10, 0]
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <FiFeather className="text-green-300" size={80} />
        </motion.div>
      </div>

      <header className="flex items-center justify-center my-4 relative z-10">
        <motion.img
          src="https://img.freepik.com/premium-vector/little-krishna-playing-flute_219784-111.jpg"
          alt="Lord Krishna"
          className="w-16 h-16 rounded-full object-cover border-2 border-yellow-400 shadow-lg"
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{
            duration: 3,
            repeat: Infinity,
            repeatType: "reverse"
          }}
        />
        <div className="ml-4">
          <h1 className="text-3xl font-bold text-yellow-100">RAG Conversational Agent</h1>
          <p className="text-blue-200 text-sm">Divine guidance for your journey</p>
        </div>
      </header>

      <div className="w-full max-w-3xl flex-1 flex flex-col relative z-10">
        <div className="flex-1 mb-2 space-y-6 px-4 py-6 rounded-3xl bg-black bg-opacity-30 backdrop-blur-sm border border-blue-900 shadow-xl overflow-y-auto max-h-[70vh]">
          {messages.map((msg, i) => (
            <ChatBubble key={i} text={msg.text} sender={msg.sender} />
          ))}

          {loading && (
            <ChatBubble
              sender="bot"
              text={
                <motion.span
                  animate={{ opacity: [0.7, 1, 0.7] }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                  className="select-none"
                >
                  thinking...
                </motion.span>
              }
            />
          )}

          <div ref={messagesEndRef} />
        </div>

        <motion.div className="relative" whileHover={{ scale: 1.01 }}>
          <input
            type="text"
            className="w-full px-6 py-4 pr-16 rounded-full bg-gray-800 bg-opacity-70 border border-blue-800 focus:border-yellow-500 outline-none text-white placeholder-blue-300 shadow-lg backdrop-blur-sm"
            placeholder="Share your thoughts, dear one..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            disabled={loading}
          />
          <motion.button
            className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-yellow-500 bg-opacity-90 p-3 rounded-full hover:bg-yellow-400 transition-all"
            onClick={sendMessage}
            whileTap={{ scale: 0.9 }}
            disabled={loading}
          >
            <FiSend className="text-gray-900" size={20} />
          </motion.button>
        </motion.div>
      </div>

      <footer className="mt-6 text-center text-blue-300 text-sm opacity-70">
        <p>Every word is a blessing, every thought a prayer</p>
      </footer>
    </div>
  );
}
