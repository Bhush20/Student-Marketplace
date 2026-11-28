import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { 
  X, 
  Send, 
  MessageSquare, 
  ShieldCheck, 
  MapPin
} from 'lucide-react';

const SOCKET_SERVER_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const ChatDrawer = ({ 
  isOpen, 
  onClose, 
  activeProduct, 
  otherUser, 
  currentUser 
}) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const [conversationsList, setConversationsList] = useState([]);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Quick replies for campus transactions
  const quickReplies = [
    "Hey! Is this still available?",
    "Can we meet at the library reading hall?",
    "Can we meet near the campus canteen?",
    "What is your final price?"
  ];

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, otherUserTyping]);

  // Load conversations list
  useEffect(() => {
    const fetchConversations = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;

      try {
        const res = await fetch(`${SOCKET_SERVER_URL}/api/chat/conversations`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setConversationsList(data);
        }
      } catch (err) {
        console.error('Error fetching conversations:', err);
      }
    };

    if (isOpen) {
      fetchConversations();
    }
  }, [isOpen]);

  // Socket Connection and Chat History for active chat
  useEffect(() => {
    if (!isOpen || !activeProduct || !otherUser || !currentUser) return;

    const token = localStorage.getItem('token');

    // 1. Fetch initial message history
    const fetchHistory = async () => {
      try {
        const res = await fetch(
          `${SOCKET_SERVER_URL}/api/chat/history/${activeProduct._id}/${otherUser._id || otherUser.id}`,
          { headers: { 'Authorization': `Bearer ${token}` } }
        );
        if (res.ok) {
          const data = await res.json();
          setMessages(data);
        }
      } catch (err) {
        console.error('Error fetching chat history:', err);
      }
    };
    fetchHistory();

    // 2. Setup Socket.io
    const socket = io(SOCKET_SERVER_URL);
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Socket connected to server');
      socket.emit('join_chat', {
        productId: activeProduct._id,
        userId: currentUser.id || currentUser._id,
        otherUserId: otherUser._id || otherUser.id
      });
    });

    socket.on('receive_message', (newMsg) => {
      setMessages((prev) => [...prev, newMsg]);
    });

    socket.on('user_typing', ({ isTyping }) => {
      setOtherUserTyping(isTyping);
    });

    return () => {
      socket.disconnect();
    };
  }, [isOpen, activeProduct, otherUser, currentUser]);

  if (!isOpen) return null;

  // Handle typing indicator
  const handleInputChange = (e) => {
    setInputMessage(e.target.value);

    if (socketRef.current && activeProduct && otherUser && currentUser) {
      socketRef.current.emit('typing', {
        productId: activeProduct._id,
        userId: currentUser.id || currentUser._id,
        otherUserId: otherUser._id || otherUser.id,
        isTyping: true
      });

      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        socketRef.current?.emit('typing', {
          productId: activeProduct._id,
          userId: currentUser.id || currentUser._id,
          otherUserId: otherUser._id || otherUser.id,
          isTyping: false
        });
      }, 1500);
    }
  };

  // Send message
  const handleSendMessage = async (textToSend) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || !activeProduct || !otherUser || !currentUser) return;

    const currentUserId = currentUser.id || currentUser._id;
    const otherUserId = otherUser._id || otherUser.id;

    // Send through Socket if connected
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('send_message', {
        senderId: currentUserId,
        receiverId: otherUserId,
        productId: activeProduct._id,
        text
      });
    } else {
      // Fallback to HTTP
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${SOCKET_SERVER_URL}/api/chat/send`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            receiverId: otherUserId,
            productId: activeProduct._id,
            text
          })
        });
        if (res.ok) {
          const savedMsg = await res.json();
          setMessages((prev) => [...prev, savedMsg]);
        }
      } catch (err) {
        console.error('Failed to send fallback message:', err);
      }
    }

    setInputMessage('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex justify-end animate-fade-in">
      <div 
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between border-l border-gray-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="p-4 border-b border-gray-200 bg-white sticky top-0 z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 hover:text-black transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {otherUser && activeProduct ? (
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-500 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                  {otherUser.name ? otherUser.name.charAt(0).toUpperCase() : 'S'}
                </div>
                <div>
                  <div className="flex items-center gap-1 font-bold text-sm text-gray-900 leading-tight">
                    {otherUser.name}
                    {otherUser.isVerified && (
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-600" title="Verified Campus Student" />
                    )}
                  </div>
                  <div className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    Campus Verified
                  </div>
                </div>
              </div>
            ) : (
              <div className="font-bold text-base text-gray-900 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-indigo-600" />
                Campus Conversations
              </div>
            )}
          </div>
        </div>

        {/* Product Context Banner (Shown inside active chat) */}
        {activeProduct && otherUser && (
          <div className="bg-gray-50 p-3 border-b border-gray-200 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-12 h-12 rounded-xl bg-gray-200 overflow-hidden shrink-0 border border-gray-200">
                {activeProduct.image ? (
                  <img src={activeProduct.image} alt={activeProduct.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">📦</div>
                )}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-gray-900 truncate">{activeProduct.title}</p>
                <p className="text-xs font-extrabold text-black">₹{activeProduct.price}</p>
                <p className="text-[10px] text-gray-500 flex items-center gap-1 truncate">
                  <MapPin className="w-3 h-3 text-indigo-500 shrink-0" />
                  {activeProduct.campusLocation || 'Campus Meeting Spot'}
                </p>
              </div>
            </div>

            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 shrink-0">
              {activeProduct.status === 'sold' ? 'SOLD' : 'AVAILABLE'}
            </span>
          </div>
        )}

        {/* Message Thread Body */}
        {activeProduct && otherUser ? (
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#fafafa]">
            
            {/* Campus Safety Tag */}
            <div className="text-center my-2">
              <span className="inline-block bg-blue-50 text-blue-700 text-[10px] font-medium px-3 py-1 rounded-full border border-blue-100">
                🛡️ Chat encrypted. Arrange daylight meetups in public campus areas.
              </span>
            </div>

            {messages.length === 0 ? (
              <div className="text-center py-12 text-gray-400 text-xs">
                <p className="font-semibold text-gray-600 mb-1">No messages yet!</p>
                <p>Send a quick inquiry to start the conversation.</p>
              </div>
            ) : (
              messages.map((msg, idx) => {
                const currentId = currentUser?.id || currentUser?._id;
                const isMine = msg.sender?._id === currentId || msg.sender === currentId;

                return (
                  <div
                    key={msg._id || idx}
                    className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-xs font-medium shadow-xs ${
                        isMine
                          ? 'bg-black text-white rounded-br-xs'
                          : 'bg-white text-gray-800 border border-gray-200 rounded-bl-xs'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[9px] text-gray-400 mt-1 px-1">
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })
            )}

            {/* Other User Typing Indicator */}
            {otherUserTyping && (
              <div className="flex items-center gap-1.5 text-xs text-gray-400 italic">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                <span>{otherUser.name} is typing...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        ) : (
          /* Recent Conversations List View */
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
              Recent Inquiries
            </h4>
            {conversationsList.length === 0 ? (
              <div className="text-center py-16 text-gray-400 text-xs">
                <MessageSquare className="w-8 h-8 mx-auto text-gray-300 mb-2" />
                No message threads found yet.<br />
                Click "Chat" on any campus listing to start talking!
              </div>
            ) : (
              conversationsList.map((conv, idx) => (
                <div
                  key={idx}
                  className="bg-white p-3 rounded-2xl border border-gray-200 hover:border-black cursor-pointer transition-all shadow-xs flex items-center justify-between"
                  onClick={() => {
                    // Let user switch to active thread
                  }}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-500 text-white font-bold text-xs flex items-center justify-center shrink-0">
                      {conv.otherUser?.name ? conv.otherUser.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold text-gray-900 truncate">
                        {conv.otherUser?.name}
                      </p>
                      <p className="text-[11px] text-gray-500 font-medium truncate">
                        Re: {conv.product?.title}
                      </p>
                      <p className="text-[11px] text-gray-400 truncate italic">
                        "{conv.lastMessage}"
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] text-gray-400 shrink-0 font-medium">
                    {new Date(conv.lastMessageTime).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        {/* Quick Replies & Chat Input */}
        {activeProduct && otherUser && (
          <div className="p-3 border-t border-gray-200 bg-white">
            {/* Quick Reply Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
              {quickReplies.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(q)}
                  className="shrink-0 text-[10px] font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 px-2.5 py-1 rounded-full transition-colors whitespace-nowrap"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2 mt-1"
            >
              <input
                type="text"
                placeholder="Type a message..."
                value={inputMessage}
                onChange={handleInputChange}
                className="flex-1 bg-gray-100 focus:bg-white border border-transparent focus:border-gray-300 rounded-full px-4 py-2.5 text-xs text-gray-900 focus:outline-none transition-all"
              />
              <button
                type="submit"
                disabled={!inputMessage.trim()}
                className="p-2.5 bg-black hover:bg-gray-800 disabled:opacity-40 text-white rounded-full transition-all active:scale-95 shadow-sm"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
};

export default ChatDrawer;
