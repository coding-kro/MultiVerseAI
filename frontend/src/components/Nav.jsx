import { MessageSquare } from 'lucide-react';
import { useSelector } from 'react-redux';

const Nav = () => {
  const { selectedConversation } = useSelector((state) => state.conversation);

  const { messages } = useSelector((state) => state.message);

  if (!selectedConversation) return null;

  return (
    <div
      className="
      h-14
      flex
      items-center
      gap-2
      sm:gap-3
      px-3
      sm:px-5
      border-b
      border-white/10
      bg-[#0d0f14]
      shrink-0
    "
    >
      {/* Conversation Icon */}
      <div
        className="
        flex
        items-center
        justify-center
        w-7
        h-7
        rounded-lg
        bg-indigo-500/10
        border
        border-indigo-500/20
        shrink-0
      "
      >
        <MessageSquare size={13} className="text-indigo-400" />
      </div>

      {/* Conversation Title */}
      <div
        className="
        flex-1
        min-w-0
      "
      >
        <div
          className="
          text-xs
          sm:text-sm
          font-semibold
          text-slate-100
          tracking-tight
          truncate
        "
        >
          {selectedConversation?.title || 'New Chat'}
        </div>
      </div>

      {/* Message Count */}
      <div
        className="
        shrink-0
        text-[9px]
        sm:text-[10px]
        font-medium
        text-slate-500
        bg-white/5
        border
        border-white/10
        px-2
        py-0.5
        rounded-full
        whitespace-nowrap
      "
      >
        {!messages || messages.length === 0
          ? 'No messages'
          : `${messages.length} Msg${messages.length === 1 ? '' : 's'}`}
      </div>
    </div>
  );
};

export default Nav;
