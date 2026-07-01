import React, { useEffect, useRef, useState } from 'react';
import { Send, Search, Image, Paperclip, MessageSquare, ArrowLeft, ExternalLink, Laptop, Circle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Client } from '@stomp/stompjs';
import axios from 'axios';
import { useSearchParams, Link } from 'react-router';

interface Message {
  id?: number;
  sender: {
    id: number;
    fullName: string;
    avatar?: string;
  };
  content: string;
  createdAt: string;
}

const getListingImage = (listing: any) => {
  if (!listing) return 'https://placehold.co/150';
  
  if (listing.images && listing.images.length > 0) {
    const firstImg = listing.images[0];
    if (typeof firstImg === 'string') {
      return firstImg;
    }
    if (firstImg && typeof firstImg === 'object' && firstImg.imageUrl) {
      return firstImg.imageUrl;
    }
  }
  
  if (listing.thumbnailUrl) {
    return listing.thumbnailUrl;
  }
  
  return 'https://placehold.co/150';
};

export default function ChatPage() {
  const { user, refreshUnreadCount } = useApp();

  const [messageInput, setMessageInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [listingInfo, setListingInfo] = useState<any>(null);
  const [roomId, setRoomId] = useState<number | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileShowChat, setMobileShowChat] = useState(false);

  const stompClient = useRef<Client | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);

  const [searchParams] = useSearchParams();
  const listingIdParam = searchParams.get('listingId');
  const sellerIdParam = searchParams.get('sellerId');

  const listingId = listingIdParam ? Number(listingIdParam) : null;
  const sellerId = sellerIdParam ? Number(sellerIdParam) : null;

  // CURRENT ROOM
  const currentRoom = rooms.find((room) => Number(room.id) === Number(roomId));

  // OTHER USER
  const otherUser = currentRoom
    ? (Number(user?.id) === Number(currentRoom.seller?.id)
        ? currentRoom.buyer
        : currentRoom.seller)
    : null;

  // =========================
  // SCROLL TO BOTTOM
  // =========================
  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    const timer = setTimeout(scrollToBottom, 50);
    return () => clearTimeout(timer);
  }, [messages]);

  // =========================
  // LOAD LISTING
  // =========================
  useEffect(() => {
    if (listingId) {
      loadListing();
    }
  }, [listingId]);

  const loadListing = async () => {
    try {
      const response = await axios.get(`http://localhost:8080/api/listings/${listingId}`);
      setListingInfo(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  // =========================
  // MARK ROOM AS READ
  // =========================
  const markAsRead = async (id: number) => {
    if (!user?.id) return;
    try {
      await axios.post(`http://localhost:8080/api/chat/${id}/read?userId=${user.id}`);
      refreshUnreadCount();
      // Update local unread count for this room
      setRooms(prev => prev.map(r => r.id === id ? { ...r, unreadCount: 0 } : r));
    } catch (e) {
      console.error('Error marking room as read:', e);
    }
  };

  // =========================
  // CREATE ROOM
  // =========================
  useEffect(() => {
    if (user?.id && sellerId && listingId) {
      createRoom();
    }
  }, [user, sellerId, listingId]);

  const createRoom = async () => {
    if (!user?.id || !sellerId || !listingId) return;

    try {
      const response = await axios.post('http://localhost:8080/api/chat/room', {
        buyerId: Number(user.id),
        sellerId: Number(sellerId),
        listingId: Number(listingId)
      });

      const newRoom = response.data;
      setRoomId(newRoom.id);
      setListingInfo(newRoom.listing);
      setMobileShowChat(true);
      markAsRead(newRoom.id);

      setRooms((prev) => {
        const exists = prev.find((room) => room.id === newRoom.id);
        if (exists) return prev;
        return [newRoom, ...prev];
      });
    } catch (error) {
      console.error(error);
    }
  };

  // =========================
  // LOAD ROOMS
  // =========================
  const loadRooms = async () => {
    if (!user?.id) return;

    try {
      const response = await axios.get(`http://localhost:8080/api/chat/rooms/${user.id}`);
      setRooms(response.data);

      // If user came to chat page normally and has rooms, select the first one
      if (response.data.length > 0 && !listingId) {
        const firstRoom = response.data[0];
        setRoomId(firstRoom.id);
        setListingInfo(firstRoom.listing);
        loadMessages(firstRoom.id);
        markAsRead(firstRoom.id);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const reloadRoomsListSilently = async () => {
    if (!user?.id) return;
    try {
      const response = await axios.get(`http://localhost:8080/api/chat/rooms/${user.id}`);
      setRooms(response.data);
    } catch (e) {
      console.error('Silent room reload failed:', e);
    }
  };

  useEffect(() => {
    if (user?.id) {
      loadRooms();
    }
  }, [user]);

  // =========================
  // LOAD MESSAGES
  // =========================
  useEffect(() => {
    if (roomId) {
      loadMessages(roomId);
    }
  }, [roomId]);

  const loadMessages = async (id: number) => {
    try {
      const response = await axios.get(`http://localhost:8080/api/chat/${id}`);
      setMessages(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  // =========================
  // WEBSOCKET
  // =========================
  useEffect(() => {
    if (!roomId) return;

    const client = new Client({
      webSocketFactory: () => new WebSocket('ws://localhost:8080/ws-chat'),
      reconnectDelay: 5000,
      onConnect: () => {
        setIsConnected(true);
        console.log('Connected websocket');

        client.subscribe(`/topic/chat/${roomId}`, (message) => {
          const newMessage = JSON.parse(message.body);
          setMessages((prev) => [...prev, newMessage]);

          // Clear read status locally if message is for the current room
          if (Number(newMessage.sender?.id) !== Number(user?.id)) {
            axios.post(`http://localhost:8080/api/chat/${roomId}/read?userId=${user.id}`)
              .then(() => refreshUnreadCount());
          }
          reloadRoomsListSilently();
        });
      }
    });

    client.activate();
    stompClient.current = client;

    return () => {
      setIsConnected(false);
      client.deactivate();
    };
  }, [roomId]);

  // =========================
  // SEND MESSAGE
  // =========================
  const handleSendMessage = () => {
    if (!messageInput.trim()) return;

    if (!stompClient.current || !isConnected) {
      console.log('WebSocket chưa kết nối');
      return;
    }

    stompClient.current.publish({
      destination: '/app/send',
      body: JSON.stringify({
        roomId: roomId,
        senderId: user?.id,
        content: messageInput
      })
    });

    setMessageInput('');
  };

  const filteredRooms = rooms.filter(room => {
    const other = Number(user?.id) === Number(room.seller?.id) ? room.buyer : room.seller;
    const name = other?.fullName || '';
    const title = room.listing?.title || '';
    return name.toLowerCase().includes(searchQuery.toLowerCase()) || 
           title.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="h-[calc(100vh-64px)] bg-gray-50/50 flex flex-col">
      <div className="max-w-7xl w-full mx-auto flex-grow flex shadow-lg rounded-2xl overflow-hidden border border-gray-200/80 bg-white my-4 h-[calc(100vh-96px)]">
        
        {/* SIDEBAR - LEFT PANEL */}
        <div className={`w-full md:w-80 flex-shrink-0 flex flex-col border-r border-gray-200 ${mobileShowChat ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-4 border-b border-gray-100 bg-white">
            <h2 className="text-2xl font-black text-gray-900 tracking-tight mb-4 flex items-center gap-2">
              <MessageSquare className="w-6 h-6 text-blue-600" />
              Trò chuyện
            </h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Tìm tin nhắn, người bán..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium transition-all"
              />
            </div>
          </div>

          {/* ROOM LIST */}
          <div className="flex-1 overflow-y-auto divide-y divide-gray-100 bg-white">
            {filteredRooms.length === 0 ? (
              <div className="p-8 text-center text-gray-400 flex flex-col items-center justify-center h-full">
                <MessageSquare className="w-10 h-10 mb-2 text-gray-300" />
                <p className="text-sm font-medium">Không tìm thấy cuộc hội thoại nào</p>
              </div>
            ) : (
              filteredRooms.map((room) => {
                const other = Number(user?.id) === Number(room.seller?.id) ? room.buyer : room.seller;
                const isSelected = roomId === room.id;
                const unread = room.unreadCount > 0;

                return (
                  <div
                    key={room.id}
                    onClick={() => {
                      setRoomId(room.id);
                      setListingInfo(room.listing);
                      setMobileShowChat(true);
                      markAsRead(room.id);
                    }}
                    className={`p-4 cursor-pointer transition-all flex items-center gap-3.5 hover:bg-gray-50/80 ${
                      isSelected ? 'bg-blue-50/70 border-l-4 border-blue-600' : ''
                    }`}
                  >
                    {/* User Avatar */}
                    <div className="relative flex-shrink-0">
                      <img
                        src={other?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${other?.email}`}
                        alt="User"
                        className="w-11 h-11 rounded-full border border-gray-150 bg-gray-50 shadow-sm"
                      />
                      {unread && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-blue-600 border-2 border-white rounded-full"></span>
                      )}
                    </div>

                    {/* Room Info Preview */}
                    <div className="flex-grow min-w-0">
                      <div className="flex justify-between items-baseline mb-0.5">
                        <h3 className={`text-sm truncate ${unread ? 'font-extrabold text-gray-900' : 'font-bold text-gray-700'}`}>
                          {other?.fullName || other?.email}
                        </h3>
                        {room.lastMessageTime && (
                          <span className="text-[10px] text-gray-400 font-semibold flex-shrink-0">
                            {new Date(room.lastMessageTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </div>
                      
                      <p className={`text-xs truncate mb-1 ${unread ? 'font-bold text-blue-600' : 'text-gray-500'}`}>
                        {room.lastMessage || 'Chưa có tin nhắn'}
                      </p>

                      <div className="flex items-center gap-1 text-[10px] text-gray-400 font-medium">
                        <Laptop className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate max-w-[140px]">{room.listing?.title}</span>
                      </div>
                    </div>

                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* CHAT WINDOW - RIGHT PANEL */}
        <div className={`flex-1 flex flex-col bg-gray-50/40 ${!mobileShowChat ? 'hidden md:flex' : 'flex'}`}>
          {roomId && otherUser ? (
            <>
              {/* CHAT HEADER */}
              <div className="p-4 border-b border-gray-250 bg-white flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setMobileShowChat(false)}
                    className="p-1.5 hover:bg-gray-100 rounded-lg md:hidden transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5 text-gray-600" />
                  </button>
                  
                  <img
                    src={otherUser?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${otherUser?.email}`}
                    alt="User"
                    className="w-10 h-10 rounded-full border border-gray-150 bg-gray-50"
                  />
                  <div>
                    <h3 className="font-extrabold text-gray-900 leading-tight">
                      {otherUser?.fullName}
                    </h3>
                    <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                      Đang kết nối
                    </span>
                  </div>
                </div>

                {/* Listing Link Header Info */}
                {listingInfo && (
                  <Link
                    to={`/listing/${listingInfo.id}`}
                    className="flex items-center gap-2.5 p-2 border border-blue-100 hover:border-blue-200 bg-blue-50/40 hover:bg-blue-50 rounded-xl transition-all max-w-[280px] sm:max-w-sm text-left group"
                  >
                    <div className="min-w-0 pr-1">
                      <h4 className="text-xs font-bold text-gray-800 truncate leading-snug group-hover:text-blue-600 transition-colors">
                        {listingInfo.title}
                      </h4>
                      <span className="text-xs font-black text-red-600 block">
                        {listingInfo.price?.toLocaleString('vi-VN')} ₫
                      </span>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-blue-500 flex-shrink-0 opacity-80 group-hover:opacity-100 transition-opacity" />
                  </Link>
                )}
              </div>

              {/* MESSAGES VIEW CONTAINER */}
              <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-gray-50/50">
                {messages.map((msg, index) => {
                  const isMe = Number(msg.sender?.id) === Number(user?.id);
                  const msgTime = new Date(msg.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

                  return (
                    <div
                      key={msg.id || index}
                      className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-scale-in`}
                    >
                      <div className="flex gap-2 max-w-[75%] items-end">
                        {/* Recipient Avatar shown on left side bubble */}
                        {!isMe && (
                          <img
                            src={otherUser?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${otherUser?.email}`}
                            alt="Avatar"
                            className="w-7 h-7 rounded-full bg-gray-50 border border-gray-150 mb-1"
                          />
                        )}

                        <div className="flex flex-col">
                          {!isMe && (
                            <span className="text-[10px] font-bold text-gray-400 mb-0.5 ml-1">
                              {msg.sender?.fullName}
                            </span>
                          )}

                          <div
                            className={`px-4 py-2.5 shadow-sm leading-relaxed text-sm ${
                              isMe
                                ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-3xl rounded-tr-sm font-medium'
                                : 'bg-white text-gray-800 border border-gray-200/80 rounded-3xl rounded-tl-sm font-medium'
                            }`}
                          >
                            {msg.content}
                          </div>

                          <span className={`text-[9px] text-gray-400 font-semibold mt-1 px-1.5 ${isMe ? 'text-right' : 'text-left'}`}>
                            {msgTime}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* MESSAGE INPUT BOX */}
              <div className="p-4 border-t border-gray-200/80 bg-white">
                <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-2xl p-2 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all">
                  
                  {/* Photo attachment placeholder */}
                  <button className="p-2 hover:bg-gray-200 rounded-xl transition-colors">
                    <Image className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                  </button>

                  <button className="p-2 hover:bg-gray-200 rounded-xl transition-colors">
                    <Paperclip className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                  </button>

                  <input
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder="Nhập tin nhắn..."
                    className="flex-grow bg-transparent border-none text-sm font-medium text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-0 px-2"
                  />

                  <button
                    onClick={handleSendMessage}
                    disabled={!isConnected || !messageInput.trim()}
                    className="p-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl shadow-sm transition-all flex items-center justify-center"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* PLACEHOLDER WHEN NO ROOM ACTIVE */
            <div className="flex-1 flex flex-col items-center justify-center p-8 bg-gray-50/30 text-center select-none">
              <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4 shadow-inner">
                <MessageSquare className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-extrabold text-gray-800">Hộp thư trò chuyện</h3>
              <p className="text-gray-400 text-sm max-w-sm mt-1.5 leading-relaxed font-medium">
                Chọn một cuộc trò chuyện từ thanh bên trái hoặc nhắn tin trực tiếp từ tin đăng để bắt đầu trao đổi, thương lượng.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}