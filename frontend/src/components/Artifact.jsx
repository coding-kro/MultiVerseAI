import {
  Check,
  Code2,
  Copy,
  Eye,
  PanelRightClose,
  PanelRightOpen,
  X,
} from 'lucide-react';

import { useState } from 'react';
import { useSelector } from 'react-redux';
import { easeInOut, motion } from 'motion/react';
import Editor from '@monaco-editor/react';

const Artifact = ({ open, setOpen }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [tab, setTab] = useState('code');
  const [activeFile, setActiveFile] = useState(0);
  const [copied, setCopied] = useState(false);

  const { artifacts } = useSelector((state) => state.message);

  if (!artifacts || artifacts.length === 0) return null;

  const file = artifacts[0]?.files?.[activeFile];

  const htmlFile = artifacts[0]?.files?.find((f) => f.name === 'index.html');

  const cssFile = artifacts[0]?.files?.find((f) => f.name === 'style.css');

  const jsFile = artifacts[0]?.files?.find((f) => f.name === 'script.js');

  const canPreview = Boolean(htmlFile);

  const previewDoc = `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<style>
${cssFile?.content || ''}
</style>

</head>

<body>

${htmlFile?.content || ''}

<script>
${jsFile?.content || ''}
</script>

</body>
</html>
`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(file?.content || '');

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const detectLanguage = (fileName = '') => {
    const name = fileName.toLowerCase();

    if (name.endsWith('.html')) return 'html';
    if (name.endsWith('.css')) return 'css';
    if (name.endsWith('.js')) return 'javascript';
    if (name.endsWith('.jsx')) return 'javascript';
    if (name.endsWith('.ts')) return 'typescript';
    if (name.endsWith('.tsx')) return 'typescript';
    if (name.endsWith('.json')) return 'json';
    if (name.endsWith('.py')) return 'python';
    if (name.endsWith('.cpp')) return 'cpp';

    return 'plaintext';
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <motion.div
        initial={false}
        animate={{
          width: collapsed ? 48 : 420,
        }}
        transition={{
          duration: 0.25,
          ease: easeInOut,
        }}
        className={`
          fixed lg:static
          top-0 right-0
          z-50
          h-dvh lg:h-full

          ${open ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}

          transition-transform duration-300

          ${collapsed ? 'lg:flex' : 'flex'}

          w-full sm:w-[90vw] lg:w-auto

          border-l border-white/10
          bg-[#0d0f14]

          flex-col
          overflow-hidden
          shrink-0
        `}
      >
        {!collapsed ? (
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="h-14 px-4 border-b border-white/10 flex items-center gap-3 shrink-0">
              {/* Desktop collapse */}
              <button
                onClick={() => setCollapsed(true)}
                className="hidden lg:flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:text-white hover:bg-white/10"
              >
                <PanelRightClose size={16} />
              </button>

              {/* Mobile close */}
              <button
                onClick={() => setOpen(false)}
                className="lg:hidden flex items-center justify-center w-8 h-8 rounded-lg text-slate-400 hover:bg-white/10"
              >
                <X size={18} />
              </button>

              <div className="flex items-center gap-2 flex-1 min-w-0">
                <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                  <Code2 size={13} className="text-indigo-400" />
                </div>

                <div className="text-sm font-medium text-slate-200 truncate">
                  {artifacts[0]?.title}
                </div>
              </div>

              <button
                onClick={handleCopy}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
              </button>

              {canPreview && (
                <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-lg">
                  <button
                    onClick={() => setTab('code')}
                    className={`
          flex items-center gap-1 px-2 py-1 text-xs rounded-md
          ${
            tab === 'code'
              ? 'bg-indigo-500 text-white'
              : 'text-slate-400 hover:text-white'
          }
        `}
                  >
                    <Code2 size={12} />
                    <span className="hidden sm:inline">Code</span>
                  </button>

                  <button
                    onClick={() => setTab('preview')}
                    className={`
          flex items-center gap-1 px-2 py-1 text-xs rounded-md
          ${
            tab === 'preview'
              ? 'bg-indigo-500 text-white'
              : 'text-slate-400 hover:text-white'
          }
        `}
                  >
                    <Eye size={12} />
                    <span className="hidden sm:inline">Preview</span>
                  </button>
                </div>
              )}
            </div>

            {/* Files */}
            {tab === 'code' && (
              <div className="flex overflow-x-auto border-b border-white/10">
                {artifacts[0]?.files?.map((f, index) => (
                  <button
                    key={f.name}
                    onClick={() => setActiveFile(index)}
                    className={`
                            px-4 py-2.5
                            text-xs
                            whitespace-nowrap

                            ${
                              activeFile === index
                                ? 'text-indigo-400'
                                : 'text-slate-500'
                            }
                          `}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            )}

            {/* Content */}
            <div className="flex-1 overflow-hidden">
              {tab === 'preview' && canPreview ? (
                <iframe
                  title="preview"
                  srcDoc={previewDoc}
                  sandbox="allow-scripts"
                  className="w-full h-full bg-white"
                />
              ) : (
                <Editor
                  theme="vs-dark"
                  language={detectLanguage(file?.name)}
                  value={file?.content || ''}
                  options={{
                    readOnly: true,
                    minimap: {
                      enabled: false,
                    },
                    fontSize: 14,
                    wordWrap: 'on',
                    automaticLayout: true,
                    scrollBeyondLastLine: false,
                  }}
                />
              )}
            </div>
          </div>
        ) : (
          /* Desktop collapsed */
          <div className="hidden lg:flex h-full flex-col items-center py-4 gap-4">
            <button
              onClick={() => setCollapsed(false)}
              className="p-2 rounded-lg hover:bg-white/10 text-slate-400"
            >
              <PanelRightOpen size={16} />
            </button>

            <div
              className="text-xs text-slate-500 uppercase"
              style={{
                writingMode: 'vertical-lr',
                transform: 'rotate(180deg)',
              }}
            >
              {artifacts[0]?.title}
            </div>
          </div>
        )}
      </motion.div>
    </>
  );
};

export default Artifact;
