import { useEffect, useState } from 'react';
import {
  Coins,
  LogOut,
  MessagesSquare,
  PanelLeftIcon,
  PanelRight,
  PenSquare,
  Plus,
  User,
  Loader2,
} from 'lucide-react';
import { getConversations } from '../features/getConversations.js';
import { useDispatch, useSelector } from 'react-redux';
import {
  addConversation,
  setConversations,
  setSelectConversation,
} from '../redux/conversationSlice.js';
import { createConversation } from '../features/createConversation.js';
import logout from '../features/logout.js';
import { setUserdata } from '../redux/userSlice.js';

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const dispatch = useDispatch();

  const { conversations, selectedConversation } = useSelector(
    (state) => state.conversation,
  );
  const { userData } = useSelector((state) => state.user);

  useEffect(() => {
    setImageError(false);
  }, [userData?.userId]);

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const data = await getConversations();
        if (data) dispatch(setConversations(data));
      } catch (error) {
        console.error('Failed to fetch conversations:', error);
      }
    };

    if (userData?.userId) {
      fetchConversations();
    }
  }, [userData?.userId, dispatch]);

  const handleCreateConversation = async () => {
    if (isCreating) return;

    setIsCreating(true);
    try {
      const data = await createConversation();
      if (data) {
        dispatch(addConversation(data));
        dispatch(setSelectConversation(data));
      }

      if (window.innerWidth < 1024) setCollapsed(true);
    } catch (error) {
      console.error('Failed to create conversation:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      dispatch(setUserdata(null));
      dispatch(setConversations([]));
      dispatch(setSelectConversation(null));
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <>
      {/* 1. Mobile Backdrop Overlay */}
      {!collapsed && (
        <div
          onClick={() => setCollapsed(true)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden transition-opacity duration-300 ease-in-out"
          aria-hidden="true"
        />
      )}

      {/* 2. Persistent Sidebar Container (Fixed positioned) */}
      <div
        className={`fixed inset-y-0 left-0 z-50 h-screen bg-[#0d0f14] border-r border-white/10 flex flex-col shrink-0 transition-all duration-300 ease-in-out
          ${
            collapsed
              ? '-translate-x-full lg:translate-x-0 w-64 lg:w-14'
              : 'translate-x-0 w-64'
          }
        `}
      >
        {/* MINI SIDEBAR CONTENT */}
        <div
          className={`flex-col items-center py-4 h-full hidden lg:flex absolute inset-0 transition-opacity duration-200 ${
            collapsed ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <button
            onClick={() => setCollapsed(false)}
            aria-label="Expand sidebar"
            className="flex items-center justify-center w-9 h-9 rounded-xl text-slate-500 hover:text-slate-200 hover:bg-white/5 transition-colors duration-150 bg-transparent border-none cursor-pointer mb-1"
          >
            <PanelRight />
          </button>

          <button
            onClick={handleCreateConversation}
            disabled={isCreating}
            aria-label="New chat"
            className="flex items-center justify-center w-9 h-9 rounded-xl text-slate-500 hover:text-slate-200 hover:bg-white/5 transition-colors duration-150 bg-transparent border-none cursor-pointer disabled:opacity-50"
          >
            {isCreating ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Plus size={17} />
            )}
          </button>

          <div className="flex-1 overflow-y-auto w-full px-2.5 pb-2 scrollbar-none [&::-webkit-scrollbar]:hidden pt-5 flex flex-col items-center">
            {conversations?.map((conv) => {
              const isActive = selectedConversation?._id === conv?._id;
              return (
                <div
                  key={conv._id}
                  onClick={() => dispatch(setSelectConversation(conv))}
                  className={`flex items-center justify-center cursor-pointer mb-0.5 w-9 h-9 rounded-[10px] border transition-colors duration-150 ${
                    isActive
                      ? 'bg-indigo-500/10 border-indigo-500/10'
                      : 'bg-transparent border-transparent hover:bg-white/5'
                  }`}
                >
                  <div
                    className={`flex items-center justify-center shrink-0 w-5 h-5 rounded-lg transition-colors duration-150 ${
                      isActive
                        ? 'bg-indigo-500/15 text-indigo-400'
                        : 'bg-white/5 text-slate-500'
                    }`}
                  >
                    <MessagesSquare size={13} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="relative shrink-0 mt-2">
            {userData?.avatar && !imageError ? (
              <img
                className="w-9 h-9 rounded-[10px] object-cover border-2 border-indigo-500/25"
                src={userData.avatar}
                alt={userData.name || 'avatar'}
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="w-9 h-9 rounded-[10px] bg-white/5 flex items-center justify-center">
                <User size={15} className="text-slate-400" />
              </div>
            )}
          </div>
        </div>

        {/* FULL SIDEBAR CONTENT */}
        <div
          className={`flex flex-col h-full w-64 transition-opacity duration-200 ${
            collapsed ? 'opacity-0 lg:pointer-events-none' : 'opacity-100'
          }`}
        >
          {/* Header */}
          <div className="flex items-center gap-2 px-4 py-4 border-b border-white/10 shrink-0">
            <button
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              className="hidden lg:flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/5 transition-colors duration-150 bg-transparent border-none cursor-pointer"
            >
              <PanelLeftIcon />
            </button>
            <span className="text-[16px] font-semibold text-slate-100 tracking-tight flex-1 truncate">
              MultiVerse AI
            </span>
            <span className="text-[10px] font-medium text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full tracking-wide">
              free
            </span>
            <button
              onClick={handleCreateConversation}
              disabled={isCreating}
              aria-label="New chat"
              className="flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/5 transition-colors duration-150 bg-transparent border-none cursor-pointer disabled:opacity-50"
            >
              <PenSquare size={14} />
            </button>
          </div>

          {/* New chat */}
          <div className="px-4 pt-4 pb-1 shrink-0">
            <button
              onClick={handleCreateConversation}
              disabled={isCreating}
              className="w-full flex items-center justify-center gap-2 text-sm font-medium text-white bg-linear-to-br from-indigo-500 to-violet-700 rounded-xl py-2.5 border-none cursor-pointer hover:opacity-90 transition-opacity duration-150 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isCreating ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Plus size={15} />
              )}
              New Chat
            </button>
          </div>

          {/* Conversation Header */}
          <div className="px-5 pt-4 pb-1.5 text-[10.5px] font-semibold uppercase tracking-widest text-slate-600 shrink-0">
            {!conversations || conversations.length === 0
              ? 'No Recent Conversations'
              : 'Recents'}
          </div>

          {/* Conversation list */}
          <div className="flex-1 overflow-y-auto px-2.5 pb-2 scrollbar-none [&::-webkit-scrollbar]:hidden">
            {conversations?.map((conv) => {
              const isActive = selectedConversation?._id === conv?._id;

              return (
                <div
                  key={conv._id}
                  onClick={() => {
                    dispatch(setSelectConversation(conv));
                    if (window.innerWidth < 1024) setCollapsed(true);
                  }}
                  className={`flex items-center gap-2.5 cursor-pointer mb-0.5 px-3 py-2.5 rounded-[10px] border transition-colors duration-150 ${
                    isActive
                      ? 'bg-indigo-500/10 border-indigo-500/10'
                      : 'bg-transparent border-transparent hover:bg-white/5'
                  }`}
                >
                  <div
                    className={`flex items-center justify-center shrink-0 w-7 h-7 rounded-lg transition-colors duration-150 ${
                      isActive
                        ? 'bg-indigo-500/15 text-indigo-400'
                        : 'bg-white/5 text-slate-500'
                    }`}
                  >
                    <MessagesSquare size={13} />
                  </div>

                  <span
                    className={`text-[13px] font-medium truncate ${
                      isActive ? 'text-slate-100' : 'text-slate-300'
                    }`}
                  >
                    {conv?.title || 'New Chat'}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Divider */}
          <div className="mx-2.5 h-px bg-white/10 shrink-0"></div>

          {/* Footer */}
          <div className="px-3.5 py-3.5 shrink-0">
            {userData ? (
              <div className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 transition-colors duration-150">
                <div className="relative shrink-0">
                  {userData?.avatar && !imageError ? (
                    <img
                      className="w-9 h-9 rounded-[10px] object-cover border-2 border-indigo-500/25"
                      src={userData.avatar}
                      alt={userData.name || 'avatar'}
                      onError={() => setImageError(true)}
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-[10px] bg-white/5 flex items-center justify-center">
                      <User size={15} className="text-slate-400" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-[13.5px] font-semibold text-slate-100 truncate">
                    {userData?.name || 'User'}
                  </p>
                  <p className="text-[11px] text-slate-600 mt-px">Free plan</p>
                </div>

                <div className="flex gap-1">
                  <button
                    aria-label="Subscription"
                    className="flex items-center justify-center w-7 h-7 rounded-[7px] border-none bg-transparent text-yellow-600 cursor-pointer hover:bg-white/10 hover:text-slate-400 transition-all duration-150"
                  >
                    <Coins size={16} />
                  </button>
                  <button
                    aria-label="Logout"
                    onClick={handleLogout}
                    className="flex items-center justify-center w-7 h-7 rounded-[7px] border-none bg-transparent text-slate-600 cursor-pointer hover:bg-white/10 hover:text-slate-400 transition-all duration-150"
                  >
                    <LogOut size={16} />
                  </button>
                </div>
              </div>
            ) : (
              <button className="w-full flex items-center justify-center gap-2 text-sm font-medium text-slate-200 bg-white/5 border border-white/10 rounded-xl py-2.5 cursor-pointer hover:bg-white/10 transition-colors duration-150">
                Login
              </button>
            )}
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className={`hidden lg:block shrink-0 transition-all duration-300 ease-in-out ${
          collapsed ? 'w-14' : 'w-64'
        }`}
      />
    </>
  );
};

export default Sidebar;
