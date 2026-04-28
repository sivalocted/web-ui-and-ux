import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, 
  Upload as UploadIcon, 
  Files as FilesIcon, 
  Settings as SettingsIcon, 
  Zap, 
  LogOut,
  Loader2,
  CheckCircle2,
  CloudUpload
} from 'lucide-react';
import { cn } from './lib/utils';

// --- Types ---
type UserPlan = 'free' | 'paid';
type View = 'chat' | 'upload' | 'files' | 'settings';

interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
  timestamp: Date;
}

interface UploadedFile {
  id: string;
  name: string;
  size: string;
  type: string;
  date: string;
}

// --- Components ---

const Button = ({ 
  children, 
  className, 
  variant = 'primary', 
  onClick, 
  disabled,
  isLoading
}: { 
  children: React.ReactNode; 
  className?: string; 
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'premium';
  onClick?: () => void;
  disabled?: boolean;
  isLoading?: boolean;
}) => {
  const variants = {
    primary: 'bg-accent-gradient text-white shadow-glow',
    secondary: 'bg-white/5 text-white border border-white/10 hover:bg-white/10',
    outline: 'border border-white/10 bg-transparent hover:bg-white/5 text-text-s',
    ghost: 'bg-transparent hover:bg-white/5 text-text-s hover:text-white',
    premium: 'bg-accent-gradient text-white shadow-glow'
  };

  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.02, y: -1 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
      className={cn(
        'px-4 py-2 rounded-[10px] font-semibold transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2',
        variants[variant],
        className
      )}
      onClick={onClick}
      disabled={disabled || isLoading}
    >
      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : children}
    </motion.button>
  );
};

const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean, onClose: () => void, title: string, children: React.ReactNode }) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/85 backdrop-blur-md"
          onClick={onClose}
        />
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="relative w-full max-w-md glass rounded-[16px] overflow-hidden shadow-2xl p-10 text-center"
        >
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-white">{title}</h3>
          </div>
          <div>
            {children}
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

const LockedOverlay = ({ title, subtitle, onPay }: { title: string, subtitle?: string, onPay: () => void }) => (
  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center animate-in fade-in duration-500 bg-[#050505]/70 backdrop-blur-[8px]">
    <motion.div 
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="text-center"
    >
      <h3 className="text-2xl font-bold text-white mb-3">{title}</h3>
      <p className="text-text-s mb-8">{subtitle || 'Upgrade to Pro plan for ₹1 only'}</p>
      <Button variant="primary" className="px-8 py-3" onClick={onPay}>
        Pay Now
      </Button>
    </motion.div>
  </div>
);

// --- Main Application ---

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [plan, setPlan] = useState<UserPlan>('free');
  const [currentView, setCurrentView] = useState<View>('chat');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentStep, setPaymentStep] = useState<'initial' | 'success'>('initial');
  
  // Data State
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'ai', text: "Hello! I'm Locted AI. How can I assist you today?", timestamp: new Date() }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [files, setFiles] = useState<UploadedFile[]>([
    { id: 'f1', name: 'Project_Specification.pdf', size: '2.4 MB', type: 'PDF', date: '21 Oct, 2023' },
    { id: 'f2', name: 'Brand_Assets.zip', size: '45.1 MB', type: 'ZIP', date: '19 Oct, 2023' }
  ]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // --- Handlers ---

  const handleLogin = () => {
    setIsLoggingIn(true);
    setTimeout(() => {
      setIsLoggedIn(true);
      setIsLoggingIn(false);
      setPlan('free');
      setCurrentView('chat');
    }, 1500);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setPlan('free');
    setCurrentView('chat');
    setMessages([{ id: '1', role: 'ai', text: "Hello! I'm Locted AI. How can I assist you today?", timestamp: new Date() }]);
  };

  const handlePayment = () => {
    setIsProcessingPayment(true);
    setTimeout(() => {
      setPaymentStep('success');
      setIsProcessingPayment(false);
      setTimeout(() => {
        setPlan('paid');
        setIsPaymentModalOpen(false);
        setPaymentStep('initial');
      }, 2000);
    }, 2000);
  };

  const handleSendMessage = () => {
    if (!chatInput.trim() || plan === 'free' || isAiTyping) return;
    
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: chatInput,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsAiTyping(true);
    
    setTimeout(() => {
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        text: `I've analyzed your text: "${userMsg.text}". As a premium user, I can process this data instantly using Locted's secure distributed nodes. Would you like a deeper report?`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMsg]);
      setIsAiTyping(false);
    }, 1500);
  };

  const handleFileUpload = () => {
    if (plan === 'free' || isUploading) return;
    
    setIsUploading(true);
    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      setUploadProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          const newFile: UploadedFile = {
            id: Date.now().toString(),
            name: `Analysis_${Math.floor(Math.random() * 1000)}.csv`,
            size: '1.2 MB',
            type: 'CSV',
            date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
          };
          setFiles(prev => [newFile, ...prev]);
          setIsUploading(false);
          setUploadProgress(0);
        }, 500);
      }
    }, 200);
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAiTyping]);

  // --- Views ---

  const LandingPage = () => (
    <div className="min-h-screen bg-[radial-gradient(circle_at_50%_-20%,_#1e1b4b_0%,_#050505_70%)] relative overflow-hidden flex flex-col items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 text-center max-w-2xl"
      >
        <div style={{ textShadow: '0 0 20px rgba(255,255,255,0.1)' }} className="mb-12">
          <h1 className="text-7xl md:text-[72px] font-extrabold text-white mb-1 tracking-[-2px] leading-tight">
            Locted
          </h1>
        </div>

        <div className="flex flex-col gap-3 w-[300px] mx-auto">
          <Button 
            variant="secondary"
            className="w-full py-3" 
            isLoading={isLoggingIn}
            onClick={handleLogin}
          >
            Login with Google
          </Button>
          <Button 
            variant="secondary" 
            className="w-full py-3"
            onClick={handleLogin}
          >
            Login with Apple
          </Button>
          <Button 
            variant="secondary" 
            className="w-full py-3"
            onClick={handleLogin}
          >
            Login with Facebook
          </Button>
        </div>

        <p className="absolute bottom-[-100px] left-1/2 -translate-x-1/2 text-xs opacity-40 font-medium">
          Designed by Siva
        </p>
      </motion.div>
    </div>
  );

  const NavItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-6 py-3 transition-all duration-200 group relative text-sm font-medium",
        active ? "bg-white/5 text-white border-r-[3px] border-indigo-500" : "text-text-s hover:text-white hover:bg-white/5"
      )}
    >
      <Icon className={cn("w-4 h-4", active ? "text-white" : "group-hover:scale-110 transition-transform")} />
      <span>{label}</span>
    </button>
  );



  if (!isLoggedIn) return <LandingPage />;

  return (
    <div className="h-screen bg-bg flex overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden md:flex w-[220px] flex-col glass border-r border-white/10 py-6 z-30">
        <div className="px-6 mb-8 py-2">
          <span className="text-2xl font-extrabold text-white tracking-[-1px]">Locted</span>
        </div>

        <nav className="flex-1">
          <NavItem icon={MessageSquare} label="Chat" active={currentView === 'chat'} onClick={() => setCurrentView('chat')} />
          <NavItem icon={UploadIcon} label="Upload" active={currentView === 'upload'} onClick={() => setCurrentView('upload')} />
          <NavItem icon={FilesIcon} label="Files" active={currentView === 'files'} onClick={() => setCurrentView('files')} />
          <NavItem icon={SettingsIcon} label="Settings" active={currentView === 'settings'} onClick={() => setCurrentView('settings')} />
        </nav>

        <div className="pt-6 mt-6 border-t border-white/5 space-y-4">
          <div className="px-4 py-4 glass rounded-2xl border-indigo-500/10">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Your Plan</span>
            </div>
            <div className="text-lg font-bold text-white mb-3">
              {plan === 'free' ? 'Starter Free' : 'Premium Elite'}
            </div>
            {plan === 'free' && (
              <Button variant="premium" className="w-full text-xs py-2" onClick={() => setIsPaymentModalOpen(true)}>
                Upgrade (₹1)
              </Button>
            )}
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-rose-400 hover:bg-rose-500/10 transition-colors group"
          >
            <LogOut className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            <span className="font-semibold">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-[radial-gradient(circle_at_top_right,_#11101d,_#050505)]">
        {/* Top Navbar */}
        <header className="h-[64px] border-b border-white/10 flex items-center justify-between px-8 z-20 sticky top-0 backdrop-blur-md">
          <div className="flex items-center gap-6">
            <div className="text-sm font-semibold text-white flex items-center gap-2">
              Welcome, Siva User
              <span className={cn(
                "px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wider",
                plan === 'free' ? "bg-slate-600 text-white" : "bg-accent-gradient shadow-glow text-white"
              )}>
                {plan.toUpperCase()}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {plan === 'free' && (
              <Button 
                variant="primary" 
                className="py-1.5 px-4 text-xs font-bold" 
                onClick={() => setIsPaymentModalOpen(true)}
              >
                Unlock Pro Plan
              </Button>
            )}
            <div className="w-8 h-8 rounded-full bg-slate-700 border border-indigo-500/50 cursor-pointer" onClick={() => setCurrentView('settings')} />
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <AnimatePresence mode="wait">
            {currentView === 'chat' && (
              <motion.div 
                key="chat"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full flex flex-col md:px-4"
              >
                 <div className="h-full flex flex-col relative overflow-hidden">
                   {plan === 'free' && <LockedOverlay title="AI Chat is Locked" onPay={() => setIsPaymentModalOpen(true)} />}
                   
                   <div className="flex-1 overflow-y-auto px-4 py-8 space-y-6 scroll-smooth">
                     {messages.map((m) => (
                       <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        key={m.id} 
                        className={cn(
                          "flex max-w-[80%]",
                          m.role === 'user' ? "ml-auto" : "mr-auto"
                        )}
                       >
                         <div className={cn(
                           "px-4 py-3 rounded-[14px] text-sm leading-relaxed",
                           m.role === 'user' 
                            ? "bg-indigo-500/20 text-white border-br-[2px]" 
                            : "bg-white/5 text-white border-bl-[2px]"
                         )}>
                            {m.text}
                         </div>
                       </motion.div>
                     ))}
                     {isAiTyping && (
                       <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex mr-auto items-center gap-2 bg-white/5 px-4 py-3 rounded-[14px]">
                         <div className="flex gap-1">
                           <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" />
                           <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                           <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                         </div>
                       </motion.div>
                     )}
                     <div ref={chatEndRef} />
                   </div>

                   <div className="pt-6 mt-auto">
                      <div className="relative flex items-center gap-3">
                        <input 
                          type="text" 
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                          placeholder="Type your message..."
                          className="flex-1 bg-white/5 border border-white/10 rounded-[10px] px-6 py-4 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50 transition-all placeholder:text-text-s/50"
                          disabled={plan === 'free' || isAiTyping}
                        />
                        <Button 
                          variant="primary" 
                          className="h-[56px] px-8 rounded-[10px]"
                          onClick={handleSendMessage}
                          disabled={plan === 'free' || !chatInput.trim() || isAiTyping}
                        >
                          Send
                        </Button>
                      </div>
                   </div>
                 </div>
              </motion.div>
            )}

            {currentView === 'upload' && (
              <motion.div 
                key="upload"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full flex flex-col md:px-4"
              >
                <div className="w-full h-full relative overflow-hidden">
                  {plan === 'free' && <LockedOverlay title="Uploads Restricted" onPay={() => setIsPaymentModalOpen(true)} />}
                  
                  <div 
                    className={cn(
                      "w-full h-full glass border-2 border-dashed border-white/10 rounded-[16px] flex flex-col items-center justify-center p-12 transition-all duration-500",
                      plan === 'free' ? "grayscale opacity-50 pointer-events-none" : "hover:border-indigo-500/30 hover:bg-white/5 cursor-pointer"
                    )}
                    onClick={handleFileUpload}
                  >
                    {isUploading ? (
                      <div className="w-full max-w-sm text-center">
                        <Loader2 className="w-16 h-16 text-indigo-500 animate-spin mx-auto mb-6" />
                        <div className="text-xl font-bold text-white mb-4">Uploading... {uploadProgress}%</div>
                        <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                          <motion.div 
                            className="h-full bg-accent-gradient shadow-glow"
                            initial={{ width: 0 }}
                            animate={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="text-5xl mb-6">☁️</div>
                        <p className="text-lg font-medium text-white mb-2">Drag & drop files or click to upload</p>
                        <p className="text-text-s text-sm text-center max-w-xs">Secure AES-256 binary ingestion</p>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {currentView === 'files' && (
              <motion.div 
                key="files"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full flex flex-col md:px-4"
              >
                 <div className="mb-8">
                    <h2 className="text-2xl font-bold text-white mb-2">My Files</h2>
                 </div>

                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {files.map((file) => (
                      <motion.div
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        key={file.id}
                        whileHover={{ y: -5 }}
                        className="glass p-6 rounded-[16px] border-white/10 text-center relative group cursor-pointer"
                      >
                         <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">
                            {file.type === 'PDF' ? '📄' : '📦'}
                         </div>
                         <h4 className="text-sm font-medium text-white mb-1 truncate">{file.name}</h4>
                         <p className="text-[11px] text-text-s font-medium">{file.size}</p>
                      </motion.div>
                    ))}
                 </div>
              </motion.div>
            )}

            {currentView === 'settings' && (
              <motion.div 
                key="settings"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full flex flex-col pt-2 md:pt-0"
              >
                 <div className="max-w-2xl mx-auto px-4 md:px-0 w-full">
                    <h2 className="text-2xl font-bold text-white mb-8">Settings</h2>
                    
                    <div className="space-y-6">
                       <section className="glass p-10 rounded-[16px] border-white/10">
                          <div className="mb-8">
                             <label className="block text-[11px] font-bold text-text-s uppercase tracking-wider mb-2">Display Name</label>
                             <input type="text" readOnly value="Siva User" className="w-full bg-white/5 border border-white/10 rounded-[8px] px-4 py-3 text-white focus:outline-none" />
                          </div>
                          <button 
                            onClick={handleLogout}
                            className="text-rose-500 font-semibold text-sm hover:opacity-80 transition-opacity px-6 py-3 border border-rose-500/20 rounded-[10px]"
                          >
                            Sign Out
                          </button>
                       </section>
                    </div>
                 </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Payment Modal */}
      <Modal 
        isOpen={isPaymentModalOpen} 
        onClose={() => !isProcessingPayment && setIsPaymentModalOpen(false)} 
        title="Unlock Locted Pro"
      >
        {paymentStep === 'initial' ? (
          <div className="text-center">
            <p className="text-text-s mb-12 text-sm font-medium">One-time payment for lifetime access</p>
            <div className="text-[56px] font-black text-white mb-12 leading-none">₹1</div>
            <Button 
               variant="primary" 
               className="w-full py-5 text-lg rounded-[10px]" 
               onClick={handlePayment}
               isLoading={isProcessingPayment}
            >
              Confirm Payment
            </Button>
            <button 
              className="mt-4 text-text-s hover:text-white transition-colors text-sm font-medium"
              onClick={() => !isProcessingPayment && setIsPaymentModalOpen(false)}
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="text-center py-8">
            <motion.div 
               initial={{ scale: 0 }} 
               animate={{ scale: 1 }} 
               className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-emerald-500/40 relative"
            >
               <motion.div 
                 initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
                 transition={{ delay: 0.3 }}
               >
                 <CheckCircle2 className="w-12 h-12 text-white" />
               </motion.div>
               <motion.div 
                  className="absolute inset-[-10px] border-2 border-emerald-500 rounded-full"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1.2, opacity: 0 }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
               />
            </motion.div>
            <h3 className="text-2xl font-black text-white mb-2">Payment Success!</h3>
            <p className="text-slate-400 px-8">Provisioning your premium nodes. Welcome to the elite tier.</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
