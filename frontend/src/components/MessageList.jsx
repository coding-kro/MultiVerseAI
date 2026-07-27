import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import MessageBubble from './MessageBubble';
import LoadingAnimation from './LoadingAnimation';

const MessageList = () => {
  const { selectedConversation } = useSelector((state) => state.conversation);
  const { messages, isLoadingAni } = useSelector((state) => state.message);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    });
  }, [messages]);

  const suggestions = [
    'Write a Netflix clone',
    'Explain Redis',
    'Build a dashboard',
  ];

  return (
    <div className="w-full h-full px-3 sm:px-5 md:px-8 lg:px-10 py-4 sm:py-6 flex flex-col overflow-y-auto scrollbar-none [&::-webkit-scrollbar]:hidden">
      {!messages || messages.length === 0 || !selectedConversation ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
          <div className="space-y-2">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-semibold text-slate-200">
              MultiVerse AI
            </h1>

            <p className="text-sm sm:text-base md:text-lg font-medium text-slate-400">
              How can I help you?
            </p>

            <p className="text-xs sm:text-sm md:text-base text-slate-500 max-w-xs sm:max-w-md md:max-w-lg leading-relaxed mx-auto">
              Ask me anything — code, ideas, explanations, or just a quick
              question.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mt-6 max-w-2xl">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                className="
                  text-xs sm:text-sm
                  px-3 py-2
                  sm:px-4 sm:py-2.5
                  rounded-lg
                  bg-white/5
                  border border-white/10
                  text-slate-400
                  hover:bg-white/10
                  hover:text-slate-200
                  transition-all
                  duration-200
                  cursor-pointer
                  w-full
                  sm:w-auto
                "
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4 sm:gap-5 w-full pb-6">
          {messages.map((msg, index) => (
            <MessageBubble
              key={msg._id || index}
              role={msg?.role}
              content={msg?.content}
              images={msg.images || []}
            />
          ))}

          {isLoadingAni && <LoadingAnimation />}
        </div>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessageList;
