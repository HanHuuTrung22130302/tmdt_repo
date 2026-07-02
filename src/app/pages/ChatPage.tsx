import React, { useEffect, useRef, useState } from 'react';
import { Send, Search, Image, Paperclip, ArrowLeft, ExternalLink, MessageSquare, Circle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Client } from '@stomp/stompjs';
import axios from 'axios';
import { useSearchParams } from 'react-router';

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

export default function ChatPage() {
  const { user } = useApp();

  const [messageInput, setMessageInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [listingInfo, setListingInfo] = useState<any>(null);
  const [roomId, setRoomId] = useState<number | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showChatWindowMobile, setShowChatWindowMobile] = useState(false);
  const [isMessagesLoading, setIsMessagesLoading] = useState(false);

  const stompClient = useRef<Client | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [searchParams] = useSearchParams();

  const listingIdParam = searchParams.get('listingId');
  const sellerIdParam = searchParams.get('sellerId');

  const listingId = listingIdParam ? Number(listingIdParam) : null;
  const sellerId = sellerIdParam ? Number(sellerIdParam) : null;

  // CURRENT ROOM
  const currentRoom = rooms.find(
    (room) => Number(room.id) === Number(roomId)
  );

  // OTHER USER
  const otherUser = currentRoom
    ? Number(user?.id) === Number(currentRoom.seller?.id)
      ? currentRoom.buyer
      : currentRoom.seller
    : null;

  // Scroll to bottom helper
  const scrollToBottom = (behavior: 'smooth' | 'auto' = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom('smooth');
    }
  }, [messages]);

  // LOAD LISTING
  useEffect(() => {
    if (listingId) {
      loadListing();
    }
  }, [listingId]);

  const loadListing = async () => {
    try {
      const response = await axios.get(
        `http://localhost:8080/api/listings/${listingId}`
      );
      setListingInfo(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  // CREATE ROOM
  useEffect(() => {
    if (user?.id && sellerId && listingId) {
      createRoom();
    }
  }, [user, sellerId, listingId]);

  const createRoom = async () => {
    if (!user?.id || !sellerId || !listingId) {
      return;
    }
    try {
      const response = await axios.post(
        'http://localhost:8080/api/chat/room',
        {
          buyerId: Number(user.id),
          sellerId: Number(sellerId),
          listingId: Number(listingId)
        }
      );

      setRoomId(response.data.id);
      setListingInfo(response.data.listing);
      setShowChatWindowMobile(true);

      setRooms((prev) => {
        const exists = prev.find((room) => room.id === response.data.id);
        if (exists) return prev;
        return [...prev, response.data];
      });
    } catch (error) {
      console.error(error);
    }
  };

  // LOAD ROOMS
  const loadRooms = async () => {
    if (!user?.id) return;
    try {
      const response = await axios.get(
        `http://localhost:8080/api/chat/rooms/${user.id}`
      );
      setRooms(response.data);

      if (response.data.length > 0 && !roomId) {
        const firstRoom = response.data[0];
        setRoomId(firstRoom.id);
        setListingInfo(firstRoom.listing);
        
        setIsMessagesLoading(true);
        const messagesResponse = await axios.get(
          `http://localhost:8080/api/chat/${firstRoom.id}`
        );
        setMessages(messagesResponse.data);
        setIsMessagesLoading(false);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (user?.id && !listingId) {
      loadRooms();
    }
  }, [user]);

  // LOAD MESSAGES ON ROOM CHANGE
  useEffect(() => {
    if (roomId) {
      loadMessages();
    }
  }, [roomId]);

  const loadMessages = async () => {
    if (!roomId) return;
    setIsMessagesLoading(true);
    try {
      const response = await axios.get(
        `http://localhost:8080/api/chat/${roomId}`
      );
      setMessages(response.data);
      setTimeout(() => scrollToBottom('auto'), 100);
    } catch (error) {
      console.error(error);
    } finally {
      setIsMessagesLoading(false);
    }
  };

  // WEBSOCKET CONNECTION
  useEffect(() => {
    if (!roomId) return;

    const client = new Client({
      webSocketFactory: () => new WebSocket('ws://localhost:8080/ws-chat'),
      reconnectDelay: 5000,
      onConnect: () => {
        setIsConnected(true);
        client.subscribe(`/topic/chat/${roomId}`, (message) => {
          const newMessage = JSON.parse(message.body);
          setMessages((prev) => {
            // Check to avoid duplicates
            if (prev.some(m => m.id === newMessage.id)) return prev;
            return [...prev, newMessage];
          });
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

  // SEND MESSAGE
  const handleSendMessage = () => {
    if (!messageInput.trim()) return;

    if (!stompClient.current || !isConnected) {
      console.warn('WebSocket chưa kết nối');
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

  // GET LISTING PREVIEW IMAGE
  const getListingImageUrl = (listing: any) => {
    if (!listing || !listing.images || listing.images.length === 0) {
      return 'https://placehold.co/100x100?text=Laptop';
    }
    const firstImg = listing.images[0];
    if (typeof firstImg === 'string') return firstImg;
    return firstImg.imageUrl || 'https://placehold.co/100x100?text=Laptop';
  };

  // FILTER ROOMS BY SEARCH
  const filteredRooms = rooms.filter((room) => {
    const other = Number(user?.id) === Number(room.seller?.id) ? room.buyer : room.seller;
    const nameMatch = other?.fullName?.toLowerCase().includes(searchQuery.toLowerCase());
    const titleMatch = room?.listing?.title?.toLowerCase().includes(searchQuery.toLowerCase());
    return nameMatch || titleMatch;
  });

  return (
    <div className="h-[calc(100vh-64px)] bg-gray-50 flex flex-col">
      <div className="max-w-7xl w-full mx-auto flex-1 flex overflow-hidden p-0 sm:p-4 gap-4">
        {/* ROOM LIST & MAIN CHAT BOX GRID */}
        <div className="flex-1 bg-white rounded-none sm:rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex">
          
          {/* LEFT SIDEBAR: LIST OF CHATS */}
          <div className={`w-full md:w-80 lg:w-96 border-r border-gray-100 flex flex-col ${
            showChatWindowMobile ? 'hidden md:flex' : 'flex'
          }`}>
            {/* Sidebar Header */}
            <div className="p-4 border-b border-gray-100 bg-white">
              <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-blue-600" />
                Tin nhắn
              </h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Tìm theo tên hoặc tên máy..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-gray-50 hover:bg-gray-100/70 focus:bg-white border border-gray-200 rounded-xl text-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Sidebar Room Items */}
            <div className="flex-1 overflow-y-auto divide-y divide-gray-50 scrollbar-thin">
              {filteredRooms.length > 0 ? (
                filteredRooms.map((room) => {
                  const other = Number(user?.id) === Number(room.seller?.id) ? room.buyer : room.seller;
                  const isActive = roomId === room.id;

                  return (
                    <div
                      key={room.id}
                      onClick={() => {
                        setRoomId(room.id);
                        setListingInfo(room.listing);
                        setShowChatWindowMobile(true);
                      }}
                      className={`p-4 flex gap-3 cursor-pointer items-center transition-all ${
                        isActive
                          ? 'bg-blue-50/70 border-l-4 border-blue-600'
                          : 'hover:bg-gray-50 border-l-4 border-transparent'
                      }`}
                    >
                      {/* Avatar with Status */}
                      <div className="relative flex-shrink-0">
                        <img
                          src={
                            other?.avatar ||
                            `https://ui-avatars.com/api/?name=${encodeURIComponent(other?.fullName || 'User')}&background=random`
                          }
                          className="w-11 h-11 rounded-full object-cover border border-gray-100 shadow-xs"
                          alt={other?.fullName}
                        />
                        <Circle className="absolute right-0 bottom-0 w-3 h-3 fill-green-500 text-white stroke-2" />
                      </div>

                      {/* Room Metadata */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 text-sm truncate">
                          {other?.fullName}
                        </h3>
                        <p className="text-xs text-gray-500 font-medium truncate mt-0.5">
                          {room?.listing?.title}
                        </p>
                      </div>

                      {/* Product Thumbnail on Right */}
                      {room.listing && (
                        <div className="flex-shrink-0 ml-1">
                          <img
                            src={getListingImageUrl(room.listing)}
                            className="w-10 h-10 rounded-lg object-cover border border-gray-100 bg-slate-50"
                            alt="product thumbnail"
                          />
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="p-8 text-center text-gray-400">
                  <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Không tìm thấy cuộc trò chuyện nào</p>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT SIDEBAR: CURRENT ACTIVE CHAT WINDOW */}
          <div className={`flex-1 flex flex-col bg-slate-50 relative ${
            showChatWindowMobile ? 'flex' : 'hidden md:flex'
          }`}>
            {otherUser ? (
              <>
                {/* CHAT WINDOW HEADER */}
                <div className="p-4 bg-white border-b border-gray-100 flex items-center gap-3">
                  {/* Mobile Back Button */}
                  <button
                    onClick={() => setShowChatWindowMobile(false)}
                    className="md:hidden p-2 -ml-2 mr-1 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5 text-gray-600" />
                  </button>

                  <div className="relative">
                    <img
                      src={
                        otherUser?.avatar ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(otherUser?.fullName || 'User')}&background=random`
                      }
                      className="w-10 h-10 rounded-full object-cover border border-gray-100"
                      alt={otherUser?.fullName}
                    />
                    <Circle className="absolute right-0 bottom-0 w-2.5 h-2.5 fill-green-500 text-white" />
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm">
                      {otherUser?.fullName}
                    </h3>
                    <p className="text-xs text-green-500 font-medium">Đang hoạt động</p>
                  </div>
                </div>

                {/* HORIZONTAL LAPTOP LISTING PREVIEW CARD */}
                {listingInfo && (
                  <div className="bg-white border-b border-gray-100 p-3 px-4 flex items-center justify-between gap-3 shadow-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={getListingImageUrl(listingInfo)}
                        className="w-11 h-11 object-cover rounded-lg border border-gray-100 bg-slate-50 flex-shrink-0"
                        alt={listingInfo.title}
                      />
                      <div className="min-w-0">
                        <h4 className="font-semibold text-xs text-gray-800 truncate">
                          {listingInfo.title}
                        </h4>
                        <p className="text-xs text-red-600 font-bold mt-0.5">
                          {listingInfo.price ? listingInfo.price.toLocaleString('vi-VN') : 0} ₫
                        </p>
                      </div>
                    </div>
                    <a
                      href={`/listing/${listingInfo.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-blue-600 hover:text-white hover:bg-blue-600 border border-blue-100 hover:border-blue-600 rounded-lg transition-all flex-shrink-0"
                    >
                      <span>Xem tin</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}

                {/* MESSAGES LIST CONTAINER */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
                  {isMessagesLoading ? (
                    <div className="h-full flex items-center justify-center text-gray-400">
                      <span className="text-sm">Đang tải tin nhắn...</span>
                    </div>
                  ) : messages.length > 0 ? (
                    messages.map((msg, index) => {
                      const isMe = Number(msg.sender?.id) === Number(user?.id);

                      return (
                        <div
                          key={index}
                          className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                        >
                          <div className={`max-w-[75%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                            {/* Sender name for other user */}
                            {!isMe && (
                              <span className="text-[11px] text-gray-500 font-medium ml-1.5 mb-1">
                                {msg.sender?.fullName}
                              </span>
                            )}

                            {/* Message Bubble */}
                            <div
                              className={`px-4 py-2.5 rounded-2xl text-[13px] leading-relaxed break-words shadow-2xs ${
                                isMe
                                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-xs'
                                  : 'bg-white border border-gray-100 text-gray-800 rounded-tl-xs'
                              }`}
                            >
                              {msg.content}
                            </div>

                            {/* Timestamp */}
                            <span className="text-[10px] text-gray-400 font-medium mt-1 mx-1.5">
                              {new Date(msg.createdAt).toLocaleTimeString('vi-VN', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 p-8">
                      <MessageSquare className="w-12 h-12 mb-2 stroke-1 opacity-40" />
                      <p className="text-sm">Bắt đầu trò chuyện bằng cách gửi tin nhắn!</p>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* INPUT MESSAGE FORM */}
                <div className="p-4 border-t border-gray-100 bg-white">
                  <div className="flex items-center gap-2">
                    {/* Attachments buttons */}
                    <div className="flex items-center gap-0.5">
                      <button className="p-2 hover:bg-gray-50 text-gray-500 hover:text-gray-700 rounded-xl transition-colors cursor-pointer">
                        <Image className="w-5 h-5" />
                      </button>
                      <button className="p-2 hover:bg-gray-50 text-gray-500 hover:text-gray-700 rounded-xl transition-colors cursor-pointer">
                        <Paperclip className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Text field */}
                    <div className="flex-1">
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
                        className="w-full px-4 py-2.5 bg-gray-50 hover:bg-gray-100/60 focus:bg-white border border-gray-200 focus:border-blue-500 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                      />
                    </div>

                    {/* Send Button */}
                    <button
                      onClick={handleSendMessage}
                      disabled={!isConnected || !messageInput.trim()}
                      className="p-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:opacity-40 disabled:pointer-events-none shadow-sm hover:shadow active:scale-95 transition-all cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              /* EMPTY ROOM WELCOME CONTAINER */
              <div className="flex-grow flex flex-col items-center justify-center p-8 text-center bg-gray-50/50">
                <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-4 shadow-2xs">
                  <MessageSquare className="w-8 h-8 stroke-[1.5]" />
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-1">
                  Chưa chọn cuộc trò chuyện nào
                </h3>
                <p className="text-sm text-gray-500 max-w-sm">
                  Vui lòng chọn một cuộc trò chuyện từ danh sách bên trái để xem tin nhắn và giao lưu với người bán.
                </p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}