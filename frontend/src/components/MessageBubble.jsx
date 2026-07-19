import Markdown from 'react-markdown';

const MessageBubble = ({ role, content }) => {
  const isUser = role === 'user';

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] lg:max-w-[72%] px-4 py-2.5 rounded-2xl text-[13.5px] leading-relaxed wrap-break-word
        ${
          isUser
            ? 'bg-linear-to-br from-indigo-500 to-violet-700 text-white rounded-tr-sm'
            : 'bg-white/5 border border-white/10 text-slate-200 rounded-tl-sm'
        }
        `}
      >
        <Markdown>
          {typeof content === 'string' ? content : String(content || '')}
        </Markdown>
      </div>
    </div>
  );
};

export default MessageBubble;
