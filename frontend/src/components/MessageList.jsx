import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import MessageBubble from './MessageBubble';

const MessageList = () => {
  const { selectedConversation } = useSelector((state) => state.conversation);
  const { messages } = useSelector((state) => state.message);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const suggestions = [
    'Write a Netflix clone',
    'Explain Redis',
    'Build a dashboard',
  ];

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6 scrollbar-none [&::-webkit-scrollbar]:hidden flex flex-col">
      {!messages || messages.length === 0 || !selectedConversation ? (
        <div className="h-full flex flex-col items-center justify-center gap-4 text-center my-auto">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-[20px] font-semibold text-slate-200 tracking-tight">
              MultiVerse AI
            </h1>
            <p className="text-[15px] font-semibold text-slate-400 tracking-tight">
              How can I help you?
            </p>
            <p className="text-[13px] text-slate-600 max-w-65 leading-relaxed">
              Ask me anything - code, ideas, explanations, or just a quick
              question
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2 mt-1">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                className="text-[12px] text-slate-400 bg-white/4 border border-white/7 px-3.5 py-1.5 rounded-lg hover:bg-white/8 hover:text-slate-200 transition-colors duration-150 cursor-pointer"
                onClick={() =>
                  console.log('TODO: Wire this up to send a message')
                }
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-5 w-full pb-4 space-y-5">
          {messages.map((msg, index) => (
            <MessageBubble
              key={msg._id || index}
              role={msg?.role}
              content={msg?.content}
              images={msg.images || []}
            />
          ))}

          <div ref={messagesEndRef} />
        </div>
      )}
    </div>
  );
};

export default MessageList;
