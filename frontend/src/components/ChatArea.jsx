import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Nav from './Nav';
import MessageList from './MessageList';
import Chatinput from './Chatinput';
import getMessages from '../features/getMessages.js';
import { setArtifacts, setMessages } from '../redux/messageSlice.js';

const ChatArea = () => {
  const { selectedConversation } = useSelector((state) => state.conversation);
  const dispatch = useDispatch();

  useEffect(() => {
    let isActive = true;

    const fetchMessages = async () => {
      if (!selectedConversation) return;

      dispatch(setMessages([]));

      if (selectedConversation.title === 'New Chat') return;

      try {
        const data = await getMessages(selectedConversation._id);
        // console.log('CHAT AREA', data);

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
    <div className="flex flex-1 flex-col  min-w-0">
      <Nav />
      <MessageList />
      <Chatinput />
    </div>
  );
};

export default ChatArea;
