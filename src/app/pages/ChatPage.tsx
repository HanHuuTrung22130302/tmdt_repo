import React, { useEffect, useRef, useState } from 'react';
import { Send, Search, Image, Paperclip } from 'lucide-react';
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

  const stompClient = useRef<Client | null>(null);

  const [searchParams] = useSearchParams();

  const listingIdParam =
    searchParams.get('listingId');

  const sellerIdParam =
    searchParams.get('sellerId');

  const listingId =
    listingIdParam
      ? Number(listingIdParam)
      : null;

  const sellerId =
    sellerIdParam
      ? Number(sellerIdParam)
      : null;

  console.log({
    listingId,
    sellerId,
    user
  });

  // CURRENT ROOM
  const currentRoom =
    rooms.find(
      (room) =>
        Number(room.id) === Number(roomId)
    );

  // OTHER USER
  const otherUser =
    currentRoom
      ? (
          Number(user?.id) ===
          Number(currentRoom.seller?.id)
            ? currentRoom.buyer
            : currentRoom.seller
        )
      : null;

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

      const response = await axios.get(
        `http://localhost:8080/api/listings/${listingId}`
      );

      setListingInfo(response.data);

    } catch (error) {

      console.error(error);

    }
  };

  // =========================
  // CREATE ROOM
  // =========================

  useEffect(() => {

    if (
      user?.id &&
      sellerId &&
      listingId
    ) {

      createRoom();

    }

  }, [user, sellerId, listingId]);

  const createRoom = async () => {

    if (
      !user?.id ||
      !sellerId ||
      !listingId
    ) {

      console.log('Thiếu dữ liệu tạo room');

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

      console.log(response.data);

      setRoomId(response.data.id);

      setListingInfo(response.data.listing);

      setRooms((prev) => {

        const exists =
          prev.find(
            (room) =>
              room.id === response.data.id
          );

        if (exists) return prev;

        return [...prev, response.data];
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

      const response = await axios.get(
        `http://localhost:8080/api/chat/rooms/${user.id}`
      );

      console.log(response.data);

      setRooms(response.data);

      if (response.data.length > 0) {

        const firstRoom =
          response.data[0];

        setRoomId(firstRoom.id);

        setListingInfo(firstRoom.listing);

        const messagesResponse =
          await axios.get(
            `http://localhost:8080/api/chat/${firstRoom.id}`
          );

        setMessages(
          messagesResponse.data
        );
      }

    } catch (error) {

      console.error(error);

    }
  };

  useEffect(() => {

    if (
      user?.id &&
      !listingId
    ) {

      loadRooms();

    }

  }, [user]);

  // =========================
  // LOAD MESSAGES
  // =========================

  useEffect(() => {

    if (roomId) {

      loadMessages();

    }

  }, [roomId]);

  const loadMessages = async () => {

    if (!roomId) return;

    try {

      const response = await axios.get(
        `http://localhost:8080/api/chat/${roomId}`
      );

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

      webSocketFactory: () =>
        new WebSocket(
          'ws://localhost:8080/ws-chat'
        ),

      reconnectDelay: 5000,

      onConnect: () => {

        setIsConnected(true);

        console.log(
          'Connected websocket'
        );

        client.subscribe(
          `/topic/chat/${roomId}`,
          (message) => {

            const newMessage =
              JSON.parse(message.body);

            setMessages((prev) => [
              ...prev,
              newMessage
            ]);
          }
        );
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

    if (
      !stompClient.current ||
      !isConnected
    ) {

      console.log(
        'WebSocket chưa kết nối'
      );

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

  return (

    <div className="h-[calc(100vh-64px)] bg-gray-50">

      <div className="max-w-7xl mx-auto h-full">

        <div className="grid grid-cols-1 md:grid-cols-3 h-full">

          {/* LEFT */}

          <div className="bg-white border-r flex flex-col">

            <div className="p-4 border-b">

              <h2 className="font-semibold text-gray-900 mb-3">
                Tin nhắn
              </h2>

              <div className="relative">

                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

                <input
                  type="text"
                  placeholder="Tìm kiếm..."
                  className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm"
                />

              </div>
            </div>

            {/* ROOMS */}

            {rooms.map((room) => {

              const other =
                Number(user?.id) ===
                Number(room.seller?.id)
                  ? room.buyer
                  : room.seller;

              return (

                <div
                  key={room.id}
                  onClick={async () => {

                    setRoomId(room.id);

                    setListingInfo(
                      room.listing
                    );

                    const response =
                      await axios.get(
                        `http://localhost:8080/api/chat/${room.id}`
                      );

                    setMessages(
                      response.data
                    );
                  }}
                  className={`p-4 border-b cursor-pointer hover:bg-gray-50 ${
                    roomId === room.id
                      ? 'bg-blue-50'
                      : ''
                  }`}
                >

                  <div className="flex gap-3">

                    <img
                      src={
                        other?.avatar ||
                        'https://ui-avatars.com/api/?name=' +
                          other?.fullName
                      }
                      className="w-10 h-10 rounded-full"
                    />

                    <div>

                      <h3 className="font-semibold">
                        {other?.fullName}
                      </h3>

                      <p className="text-sm text-gray-500">
                        {room?.listing?.title}
                      </p>

                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* RIGHT */}

          <div className="md:col-span-2 bg-white flex flex-col">

            {/* HEADER */}

            {otherUser && (

              <div className="p-4 border-b flex items-center gap-3">

                <img
                  src={
                    otherUser?.avatar ||
                    'https://ui-avatars.com/api/?name=' +
                      otherUser?.fullName
                  }
                  className="w-10 h-10 rounded-full"
                />

                <div>

                  <h3 className="font-semibold">
                    {otherUser?.fullName}
                  </h3>

                  <p className="text-sm text-gray-500">
                    {listingInfo?.title}
                  </p>

                </div>
              </div>
            )}

            {/* MESSAGES */}

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">

              {messages.map((msg, index) => {

                const isMe =
                  Number(msg.sender?.id) ===
                  Number(user?.id);

                return (

                  <div
                    key={index}
                    className={`flex ${
                      isMe
                        ? 'justify-end'
                        : 'justify-start'
                    }`}
                  >

                    <div
                      className={`max-w-[70%] ${
                        isMe
                          ? 'order-2'
                          : 'order-1'
                      }`}
                    >

                      {!isMe && (

                        <div className="text-xs text-gray-500 mb-1">

                          {msg.sender?.fullName}

                        </div>
                      )}

                      <div
                        className={`px-4 py-2 rounded-2xl ${
                          isMe
                            ? 'bg-blue-600 text-white'
                            : 'bg-white border'
                        }`}
                      >

                        {msg.content}

                      </div>

                      <div className="text-xs text-gray-400 mt-1">

                        {new Date(
                          msg.createdAt
                        ).toLocaleTimeString(
                          'vi-VN',
                          {
                            hour: '2-digit',
                            minute: '2-digit'
                          }
                        )}

                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* INPUT */}

            <div className="p-4 border-t bg-white">

              <div className="flex items-end gap-2">

                <button className="p-2 hover:bg-gray-100 rounded-lg">

                  <Image className="w-5 h-5 text-gray-500" />

                </button>

                <button className="p-2 hover:bg-gray-100 rounded-lg">

                  <Paperclip className="w-5 h-5 text-gray-500" />

                </button>

                <div className="flex-1">

                  <textarea
                    value={messageInput}
                    onChange={(e) =>
                      setMessageInput(
                        e.target.value
                      )
                    }
                    onKeyDown={(e) => {

                      if (
                        e.key === 'Enter' &&
                        !e.shiftKey
                      ) {

                        e.preventDefault();

                        handleSendMessage();
                      }
                    }}
                    placeholder="Nhập tin nhắn..."
                    rows={1}
                    className="w-full px-4 py-2 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                </div>

                <button
                  onClick={handleSendMessage}
                  disabled={!isConnected}
                  className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >

                  <Send className="w-5 h-5" />

                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}