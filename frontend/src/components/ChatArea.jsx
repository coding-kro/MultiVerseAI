import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Menu, Code2 } from 'lucide-react';

import Nav from './Nav';
import MessageList from './MessageList';
import Chatinput from './Chatinput';

import getMessages from '../features/getMessages.js';
import { setArtifacts, setMessages } from '../redux/messageSlice.js';

const ChatArea = ({ setSidebarOpen, setArtifactOpen }) => {
  const { selectedConversation } = useSelector((state) => state.conversation);

  const { artifacts } = useSelector((state) => state.message);

  const dispatch = useDispatch();

  useEffect(() => {
    let isActive = true;

    const fetchMessages = async () => {
      if (!selectedConversation) return;

      dispatch(setMessages([]));
      dispatch(setArtifacts([]));

      if (selectedConversation.title === 'New Chat') return;

      try {
        const data = await getMessages(selectedConversation._id);

        if (isActive && data?.messages) {
          dispatch(setMessages(data.messages));

          const latestArtifactMessage = [...data.messages]
            .reverse()
            .find((msg) => msg.artifacts && msg.artifacts.length > 0);

          dispatch(setArtifacts(latestArtifactMessage?.artifacts || []));
        }
      } catch (error) {
        console.error('Failed to fetch messages:', error);
      }
    };

    fetchMessages();

    return () => {
      isActive = false;
    };
  }, [selectedConversation?._id, dispatch]);

  return (
    <div className="flex flex-1 min-w-0 flex-col overflow-hidden bg-[#0d0f14]">
      {/* Mobile Header */}
      <div className="lg:hidden h-14 flex items-center justify-between px-4 border-b border-white/10 bg-[#0d0f14] shrink-0">
        {/* Menu */}
        <button
          onClick={() => setSidebarOpen(true)}
          className="flex items-center justify-center w-9 h-9 rounded-lg text-slate-300 hover:bg-white/10 transition"
          aria-label="Open sidebar"
        >
          <Menu size={22} />
        </button>

        {/* Logo */}
        <h1 className="text-sm font-semibold text-white truncate">
          MultiVerse AI
        </h1>

        {/* Artifact */}
        {artifacts?.length > 0 ? (
          <button
            onClick={() => setArtifactOpen(true)}
            className="flex items-center justify-center w-9 h-9 rounded-lg text-slate-300 hover:bg-white/10 transition"
            aria-label="Open code"
          >
            <Code2 size={22} />
          </button>
        ) : (
          <div className="w-9 h-9" />
        )}
      </div>

      {/* Conversation Header */}
      <Nav />

      {/* Messages */}
      <div className="flex-1 min-h-0 overflow-y-auto scrollbar-none [&::-webkit-scrollbar]:hidden">
        <MessageList />
      </div>

      {/* Input */}
      <Chatinput />
    </div>
  );
};

export default ChatArea;
