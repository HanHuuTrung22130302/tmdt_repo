import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Sparkles, ArrowRight, Circle } from 'lucide-react';
import { useNavigate } from 'react-router';

interface ChatMessage {
  id: string;
  text: string;
  isBot: boolean;
  products?: {
    id: number;
    title: string;
    price: number;
    thumbnailUrl?: string;
  }[];
}

export default function AiChatbot() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', text: 'Xin chào! Tôi là AI Trợ lý của cửa hàng. Bạn cần tư vấn sản phẩm gì?', isBot: true }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      text: input,
      isBot: false,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:8080/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage.text })
      });

      if (response.ok) {
        const data = await response.json();
        const botMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          text: data.reply || 'Xin lỗi, tôi không thể xử lý yêu cầu lúc này.',
          isBot: true,
          products: data.products,
        };
        setMessages((prev) => [...prev, botMessage]);
      } else {
        throw new Error('API Error');
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { id: (Date.now() + 1).toString(), text: 'Đã xảy ra lỗi kết nối với máy chủ AI.', isBot: true }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Bot Icon Button with Pulsing Wave */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="relative bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white p-4 rounded-full shadow-lg hover:shadow-xl hover:shadow-blue-500/20 transition-all hover:scale-110 flex items-center justify-center group cursor-pointer"
        >
          {/* Pulsing ring outer */}
          <span className="absolute inset-0 rounded-full bg-blue-600/35 animate-ping group-hover:hidden"></span>
          <Bot className="w-6 h-6 relative z-10" />
        </button>
      )}

      {/* Chat Window with Glassmorphism */}
      {isOpen && (
        <div 
          className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl w-80 sm:w-[400px] flex flex-col overflow-hidden border border-slate-100 transition-all duration-300 animate-in fade-in slide-in-from-bottom-5" 
          style={{ height: '520px' }}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 flex justify-between items-center shadow-xs">
            <div className="flex items-center gap-3">
              <div className="p-1.5 bg-white/10 rounded-lg">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-sm leading-tight">AI Trợ Lý Cửa Hàng</h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse"></span>
                  <span className="text-[10px] text-blue-100 font-medium">Trực tuyến</span>
                </div>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)} 
              className="text-blue-100 hover:text-white p-1 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-slate-50/50 scrollbar-thin">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.isBot ? 'justify-start' : 'justify-end'}`}>
                <div className={`flex gap-2.5 max-w-[85%] ${msg.isBot ? 'flex-row' : 'flex-row-reverse'}`}>
                  {/* Avatar Icon */}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-2xs ${
                    msg.isBot 
                      ? 'bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-600 border border-blue-100' 
                      : 'bg-gradient-to-br from-slate-100 to-slate-200 text-slate-600 border border-slate-200'
                  }`}>
                    {msg.isBot ? <Sparkles className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>

                  {/* Message Bubble */}
                  <div className={`p-3.5 rounded-2xl text-[13px] leading-relaxed ${
                    msg.isBot 
                      ? 'bg-white border border-slate-100 text-slate-800 shadow-2xs rounded-tl-xs' 
                      : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-xs shadow-sm shadow-blue-500/10'
                  }`}>
                    <div>{msg.text}</div>

                    {/* Beautiful Returned Product Cards */}
                    {msg.products && msg.products.length > 0 && (
                      <div className="mt-3.5 space-y-2.5 max-h-[260px] overflow-y-auto pr-1 scrollbar-thin">
                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1">
                          <span>Đề xuất từ cửa hàng</span>
                          <span className="w-1 h-1 rounded-full bg-slate-400 inline-block"></span>
                          <span>{msg.products.length} sản phẩm</span>
                        </div>

                        {msg.products.map((prod) => (
                          <div
                            key={prod.id}
                            onClick={() => {
                              navigate(`/listing/${prod.id}`);
                              setIsOpen(false);
                            }}
                            className="group flex gap-3 p-2.5 bg-white hover:bg-slate-50/70 border border-slate-100 hover:border-blue-200 rounded-xl cursor-pointer shadow-3xs hover:shadow-2xs transition-all duration-200 hover:-translate-y-0.5 text-slate-800"
                          >
                            {/* Product Thumbnail with Hover Effect */}
                            <div className="w-16 h-16 rounded-lg overflow-hidden border border-slate-100 flex-shrink-0 bg-slate-50">
                              <img
                                src={prod.thumbnailUrl || 'https://placehold.co/120x120?text=Laptop'}
                                alt={prod.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            </div>

                            {/* Product Info */}
                            <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                              <div>
                                <h4 className="text-xs font-bold text-slate-800 line-clamp-2 leading-tight group-hover:text-blue-600 transition-colors">
                                  {prod.title}
                                </h4>
                              </div>
                              <div className="flex items-end justify-between mt-1.5">
                                <span className="text-[13px] text-rose-600 font-extrabold tracking-tight">
                                  {prod.price ? prod.price.toLocaleString('vi-VN') : 0} ₫
                                </span>
                                <span className="inline-flex items-center gap-0.5 text-[10px] text-blue-600 font-bold opacity-0 group-hover:opacity-100 transition-all transform translate-x-1 group-hover:translate-x-0">
                                  <span>Xem</span>
                                  <ArrowRight className="w-3 h-3" />
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start items-center gap-2 text-slate-400">
                <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0 border border-blue-100 text-blue-500 animate-pulse">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="flex gap-1 items-center bg-white border border-slate-100 p-2 px-3 rounded-2xl rounded-tl-xs shadow-3xs">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-100 flex gap-2 items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Nhập nội dung cần tư vấn..."
              className="flex-1 px-4 py-2 bg-slate-50 hover:bg-slate-100/60 focus:bg-white border border-slate-200 focus:border-blue-500 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/15 transition-all"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-150 disabled:text-slate-400 text-white p-2.5 rounded-xl transition-all shadow-sm shadow-blue-500/10 active:scale-95 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
