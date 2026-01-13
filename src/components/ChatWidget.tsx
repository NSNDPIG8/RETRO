import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { X, Send, Paperclip, Smile, Image as ImageIcon, MoreHorizontal } from 'lucide-react';
import VintroLogo from './VintroLogo';
import ChatProductCard from './ChatProductCard';
import { Product } from '../AuthPage/types';
import { BlogPost } from '../AuthPage/types';
import { analyzeQuery } from '../utils/chatSearch';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: string;
  products?: Product[];
  blogPosts?: BlogPost[];
}

const QUICK_REPLIES = [
  "Cho tôi xem sản phẩm",
  "Tư vấn size",
  "Chính sách đổi trả",
  "Phí vận chuyển"
];

// Using a reliable pixel art Pokeball image URL for the launcher
const CHAT_ICON_URL = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png";

const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { 
      id: '1', 
      text: 'Xin chào! Vintro có thể hỗ trợ bạn tìm trang phục phù hợp hôm nay không?', 
      sender: 'bot',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const toggleChat = () => setIsOpen(!isOpen);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isTyping]);

  const handleSend = async (text: string = inputValue) => {
    if (!text.trim()) return;

    const userMsg: Message = { 
      id: Date.now().toString(), 
      text: text, 
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    // Phân tích câu hỏi và tìm kiếm dữ liệu
    try {
      const response = await analyzeQuery(text);
      
      setTimeout(() => {
        const botMsg: Message = { 
          id: (Date.now() + 1).toString(), 
          text: response.text || '',
          sender: 'bot',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          products: response.products,
          blogPosts: response.blogPosts
        };
        setMessages(prev => [...prev, botMsg]);
        setIsTyping(false);
      }, 1000);
    } catch (error) {
      console.error('Error analyzing query:', error);
      setTimeout(() => {
        const botMsg: Message = { 
          id: (Date.now() + 1).toString(), 
          text: 'Xin lỗi, có lỗi xảy ra. Vui lòng thử lại sau.', 
          sender: 'bot',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, botMsg]);
        setIsTyping(false);
      }, 1000);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend();
  };

  return (
    <div className="fixed bottom-6 right-6 z-[60] font-sans">
      {isOpen && (
        <div className="mb-4 w-[360px] h-[520px] bg-[#FAFAFA] rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden animate-slide-up origin-bottom-right">
          
          {/* Header */}
          <div className="px-5 py-4 bg-white border-b border-gray-100 flex justify-between items-center shadow-sm z-10">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 bg-white rounded-full border border-gray-100 flex items-center justify-center shadow-sm overflow-hidden">
                 {/* Vintro Logo inside the header */}
                 <VintroLogo className="w-full h-full object-contain p-1" />
                 <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full"></span>
              </div>
              <div>
                <h3 className="font-bold text-sm text-gray-900">Vintro Support</h3>
                <p className="text-[10px] text-gray-500 font-medium">Thường trả lời ngay</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
                 <button className="p-2 text-gray-400 hover:text-black transition-colors rounded-full hover:bg-gray-50">
                    <MoreHorizontal size={18} />
                 </button>
                <button 
                  onClick={() => setIsOpen(false)} 
                  className="p-2 text-gray-400 hover:text-black transition-colors rounded-full hover:bg-gray-50">
                  <X size={20} />
                </button>
            </div>
          </div>

          {/* Message Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#FAFAFA]">
            {/* Date Separator */}
            <div className="text-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-100 px-2 py-1 rounded">Hôm nay</span>
            </div>

            {messages.map((msg) => (
              <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`flex items-end gap-2 max-w-[85%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                   {/* Avatar for Bot - Use Vintro Logo */}
                   {msg.sender === 'bot' && (
                       <div className="w-8 h-8 bg-white rounded-full border border-gray-100 flex items-center justify-center shadow-sm flex-shrink-0 overflow-hidden">
                          <VintroLogo className="w-full h-full object-contain p-1" />
                       </div>
                   )}
                   
                   {/* Bubble - Only show if there's text */}
                   {msg.text && (
                     <div 
                        className={`px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                          msg.sender === 'user' 
                            ? 'bg-black text-white rounded-2xl rounded-tr-sm' 
                            : 'bg-white text-gray-800 rounded-2xl rounded-tl-sm border border-gray-100'
                        }`}
                      >
                        {msg.text}
                      </div>
                   )}
                </div>
                
                {/* Rich Content: Products */}
                {msg.sender === 'bot' && msg.products && msg.products.length > 0 && (
                  <div className="mt-2 max-w-[85%]">
                    <div className="grid grid-cols-1 gap-2">
                      {msg.products.map((product) => (
                        <ChatProductCard key={product.id} product={product} />
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Rich Content: Blog Posts */}
                {msg.sender === 'bot' && msg.blogPosts && msg.blogPosts.length > 0 && (
                  <div className="mt-2 max-w-[85%] space-y-2">
                    {msg.blogPosts.map((post) => (
                      <Link
                        key={post.id}
                        to={`/news/${post.id}`}
                        className="block bg-white border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow"
                      >
                        <div className="flex gap-3">
                          <img 
                            src={post.image} 
                            alt={post.title}
                            className="w-16 h-16 object-cover rounded flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-bold text-gray-900 mb-1 line-clamp-2">
                              {post.title}
                            </h4>
                            <p className="text-[10px] text-gray-500 line-clamp-2">
                              {post.excerpt}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              {post.tags.slice(0, 2).map((tag) => (
                                <span key={tag} className="text-[8px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
                
                {/* Timestamp */}
                <span className={`text-[9px] text-gray-400 mt-1 mx-9 ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                    {msg.timestamp}
                </span>
              </div>
            ))}

            {isTyping && (
               <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-white rounded-full border border-gray-100 flex items-center justify-center shadow-sm flex-shrink-0 overflow-hidden">
                      <VintroLogo className="w-full h-full object-contain p-1" />
                  </div>
                  <div className="bg-white border border-gray-100 px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm flex gap-1">
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></span>
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                  </div>
               </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Replies (Horizontal Scroll) */}
          <div className="px-4 pb-2 bg-[#FAFAFA] flex gap-2 overflow-x-auto scrollbar-hide">
              {QUICK_REPLIES.map((reply) => (
                  <button
                    key={reply}
                    onClick={() => handleSend(reply)}
                    className="flex-shrink-0 bg-white border border-gray-200 hover:border-black hover:text-black text-gray-500 text-xs px-3 py-1.5 rounded-full transition-colors whitespace-nowrap shadow-sm"
                  >
                      {reply}
                  </button>
              ))}
          </div>

          {/* Input Area */}
          <div className="p-3 bg-white border-t border-gray-100">
            <form onSubmit={handleFormSubmit} className="flex flex-col gap-2">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Nhập tin nhắn..."
                  className="w-full bg-gray-100 text-sm pl-4 pr-10 py-3 rounded-xl focus:outline-none focus:bg-white focus:ring-1 focus:ring-black transition-all placeholder-gray-400 text-black"
                />
                <button 
                  type="submit" 
                  disabled={!inputValue.trim()}
                  className={`absolute right-2 p-1.5 rounded-lg transition-all ${
                     inputValue.trim() ? 'bg-black text-white hover:bg-gray-800' : 'text-gray-400'
                  }`}
                >
                  <Send size={14} strokeWidth={2.5} />
                </button>
              </div>
              
              {/* Toolbar */}
              <div className="flex justify-between items-center px-1">
                 <div className="flex gap-1">
                    <button type="button" className="p-2 text-gray-400 hover:text-black hover:bg-gray-100 rounded-lg transition-colors">
                        <Paperclip size={18} />
                    </button>
                    <button type="button" className="p-2 text-gray-400 hover:text-black hover:bg-gray-100 rounded-lg transition-colors">
                        <ImageIcon size={18} />
                    </button>
                    <button type="button" className="p-2 text-gray-400 hover:text-black hover:bg-gray-100 rounded-lg transition-colors">
                        <Smile size={18} />
                    </button>
                 </div>
                 <span className="text-[10px] text-gray-300 italic">Powered by Vintro</span>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Launcher with Custom Icon - Keeps the Pokeball */}
      {!isOpen && (
        <button 
          onClick={toggleChat}
          className="group relative w-16 h-16 rounded-full shadow-[0_4px_20px_rgba(0,0,0,0.15)] overflow-hidden border border-gray-100 bg-white hover:scale-110 transition-transform duration-300 flex items-center justify-center"
        >
          <div className="w-10 h-10 flex items-center justify-center">
            <img 
                src={CHAT_ICON_URL} 
                alt="Chat" 
                className="w-full h-full object-contain"
                style={{ imageRendering: 'pixelated' }}
            />
          </div>
          {/* Status Dot */}
          <span className="absolute top-3 right-3 w-3 h-3 bg-green-500 border-2 border-white rounded-full z-20"></span>
        </button>
      )}
    </div>
  );
};

export default ChatWidget;