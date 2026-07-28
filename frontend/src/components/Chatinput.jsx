import {
  Mic,
  Paperclip,
  Send,
  Loader2,
  Zap,
  MessageSquare,
  Code2,
  FileText,
  Presentation,
  Globe,
  ImageIcon,
  X,
  MicOff,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import sendMessage from '../features/sendMessage.js';
import {
  addMessage,
  setArtifacts,
  setIsLoadingAni,
} from '../redux/messageSlice.js';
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
  const [selectedAgent, setSelectedAgent] = useState('auto');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const fileRef = useRef(null);
  const { selectedConversation } = useSelector((state) => state.conversation);
  const dispatch = useDispatch();

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();

    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.continuous = true;

    recognition.onresult = (event) => {
      let transcript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }

      setValue(transcript);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    // Save the instance
    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, []);

  const toggleMic = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleSendMessage = async () => {
    dispatch(setIsLoadingAni(true));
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

    const formData = new FormData();
    formData.append('prompt', value.trim());
    formData.append('conversationId', conversation?._id);
    formData.append('agent', selectedAgent);
    if (selectedFile) {
      formData.append('file', selectedFile);
    }

    dispatch(addMessage({ role: 'user', content: trimmedValue }));
    setValue('');
    setIsLoading(true);

    try {
      const data = await sendMessage(formData);

      dispatch(setIsLoadingAni(false));

      setSelectedFile(null);

      dispatch(setArtifacts(data?.artifacts || []));

      dispatch(
        addMessage({
          role: 'assistant',
          content: data?.answer,
          images: data?.images,
        }),
      );

      // console.log('CHAT INPUT', data);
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

  const agents = [
    { id: 'auto', icon: Zap, label: 'Auto' },
    { id: 'chat', icon: MessageSquare, label: 'Chat' },
    { id: 'coding', icon: Code2, label: 'Coding' },
    { id: 'pdf', icon: FileText, label: 'PDF' },
    { id: 'ppt', icon: Presentation, label: 'PPT' },
    { id: 'imageGen', icon: ImageIcon, label: 'Image Gen' },
    { id: 'search', icon: Globe, label: 'Search' },
  ];

  return (
    <div className="w-full overflow-hidden px-3 md:px-5 py-4 border-t border-white/6 bg-[#0d0f14]">
      <div className="flex flex-col gap-2 bg-white/3 border border-white/7 rounded-2xl px-4 pt-3.5 pb-3">
        <div className="flex w-[80%] gap-2 pr-2 flex-wrap">
          {agents.map((agent) => {
            const isActive = selectedAgent === agent.id;
            const Icon = agent.icon;

            return (
              <div
                key={agent.id}
                onClick={() => setSelectedAgent(agent?.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium border cursor-pointer transition-all  ${isActive ? 'bg-linear-to-r from-indigo-500 to-violet-600 text-white border-transparent shadow-[0_1px_8px_rgba(99,102,241,.35)]' : 'bg-white/3 text-slate-400 border-white/6 hover:bg-white/7'}`}
              >
                <Icon
                  size={14}
                  className={isActive ? 'text-white' : 'text-slate-500'}
                />

                {agent.label}
              </div>
            );
          })}
        </div>

        {selectedFile && (
          <div className="my-3">
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/4 px-3 py-2">
              {selectedFile?.type === 'application/pdf' ? (
                <FileText size={16} className="text-red-400" />
              ) : (
                selectedFile?.type?.startsWith('image/') && (
                  <img
                    src={URL.createObjectURL(selectedFile)}
                    className="h-10 w-10 rounded-xl object-cover mt-3"
                  />
                )
              )}

              <div>
                <p className="text-xs text-white">{selectedFile?.name}</p>
                <p className="text-[10px] text-slate-500">
                  {Math.ceil(selectedFile.size)} KB
                </p>
              </div>
              <button
                className="ml-2"
                onClick={() => {
                  setSelectedFile(null);
                  fileRef.current.value = '';
                }}
              >
                <X size={14} className="text-slate-500 hover:text-white" />
              </button>
            </div>
          </div>
        )}

        <textarea
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          value={value}
          disabled={isLoading}
          placeholder="Ask Anything..."
          rows={3}
          className="w-full pt-1.5 bg-transparent outline-none resize-none text-[14px] text-slate-200 placeholder:text-slate-600 leading-relaxed scrollbar-none [&::-webkit-scrollbar]:hidden disabled:opacity-50"
        />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <input
              type="file"
              accept=".pdf,image/*"
              hidden
              ref={fileRef}
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  setSelectedFile(file);
                }
              }}
            />
            <button
              onClick={() => fileRef.current.click()}
              disabled={isLoading}
              className="flex items-center justify-center w-8 h-8 rounded-lg text-slate-600 hover:text-slate-400 hover:bg-white/5 border border-transparent hover:border-white/6 transition-all duration-150 bg-transparent cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Paperclip size={16} />
            </button>
            <button
              onClick={toggleMic}
              disabled={isLoading}
              className={`flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-150 cursor-pointer ${
                isListening
                  ? 'bg-red-500 text-white'
                  : 'text-slate-600 hover:bg-white/5'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {isListening ? <Mic size={16} /> : <MicOff size={16} />}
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
