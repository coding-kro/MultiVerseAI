import { Mic, Paperclip, Send, Loader2 } from 'lucide-react'; // Added Loader2 for spinner
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import sendMessage from '../features/sendMessage.js';
import { addMessage } from '../redux/messageSlice.js';
import { createConversation } from '../features/createConversation.js';
import {
  addConversation,
  setConvTitle,
  setSelectConversation,
} from '../redux/conversationSlice.js';
import { updateConversation } from '../features/updateConversation.js';

const Chatinput = () => {
  const [value, setValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { selectedConversation } = useSelector((state) => state.conversation);
  const dispatch = useDispatch();

  const handleSendMessage = async () => {
    const trimmedValue = value.trim();

    if (!trimmedValue || isLoading) return;

    let conversation = selectedConversation;

    if (!conversation) {
      const conv = await createConversation();

      dispatch(setSelectConversation(conv));
      dispatch(addConversation(conv));
      conversation = conv;
    }

    if (conversation.title === 'New Chat') {
      await updateConversation({
        id: conversation?._id,
        title: value.trim(),
      });

      dispatch(
        setConvTitle({
          conversationId: conversation?._id,
          title: value.slice(0, 40),
        }),
      );
    }

    const payload = {
      prompt: trimmedValue,
      conversationId: conversation?._id,
    };

    dispatch(addMessage({ role: 'user', content: trimmedValue }));
    setValue('');
    setIsLoading(true);

    try {
      const data = await sendMessage(payload);
      dispatch(addMessage({ role: 'assistant', content: data }));
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="w-full overflow-hidden px-3 md:px-5 py-4 border-t border-white/6 bg-[#0d0f14]">
      <div className="flex flex-col gap-2 bg-white/3 border border-white/7 rounded-2xl px-4 pt-3.5 pb-3">
        <textarea
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          value={value}
          disabled={isLoading}
          placeholder="Ask Anything..."
          rows={3}
          className="w-full bg-transparent outline-none resize-none text-[14px] text-slate-200 placeholder:text-slate-600 leading-relaxed scrollbar-none [&::-webkit-scrollbar]:hidden disabled:opacity-50"
        />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <button
              disabled={isLoading}
              className="flex items-center justify-center w-8 h-8 rounded-lg text-slate-600 hover:text-slate-400 hover:bg-white/5 border border-transparent hover:border-white/6 transition-all duration-150 bg-transparent cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Paperclip size={16} />
            </button>
            <button
              disabled={isLoading}
              className="flex items-center justify-center w-8 h-8 rounded-lg text-slate-600 hover:text-slate-400 hover:bg-white/5 border border-transparent hover:border-white/6 transition-all duration-150 bg-transparent cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Mic size={16} />
            </button>
          </div>
          <button
            disabled={!value.trim() || isLoading}
            onClick={handleSendMessage}
            className={`flex items-center justify-center w-8 h-8 rounded-lg border-none transition-all duration-150 ${
              value.trim() && !isLoading
                ? 'bg-linear-to-br from-indigo-500 to-violet-700 hover:opacity-90 text-white cursor-pointer'
                : 'bg-white/5 text-slate-600 cursor-not-allowed'
            }`}
          >
            {isLoading ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Send size={15} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chatinput;
