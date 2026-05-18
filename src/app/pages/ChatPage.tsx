import React, { useEffect, useRef, useState } from 'react';
import { Send, Search, Image, Paperclip } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import axios from 'axios';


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

  const stompClient = useRef<Client | null>(null);

  // TEST ROOM
  // sau này room lấy từ backend
  const roomId = 2;

  // USER KHÁC
  const otherUser = {
    name: 'Người bán',
    avatar:
      'https://api.dicebear.com/7.x/avataaars/svg?seed=seller'
  };

  // LOAD OLD MESSAGES
  useEffect(() => {

    loadMessages();

  }, []);

  const loadMessages = async () => {

    try {

      const response = await axios.get(
        `http://localhost:8080/api/chat/${roomId}`
      );

      setMessages(response.data);

    } catch (error) {

      console.error(error);

    }
  };

  // CONNECT WEBSOCKET
  useEffect(() => {

    const socket = new SockJS(
      'http://localhost:8080/ws-chat'
    );
  
    const client = new Client({
  
      webSocketFactory: () => socket,
  
      reconnectDelay: 5000,
  
      onConnect: () => {
  
        console.log('Connected websocket');
  
        client.subscribe(
          `/topic/chat/${roomId}`,
          (message) => {
  
            const newMessage = JSON.parse(message.body);
  
            setMessages(prev => [
              ...prev,
              newMessage
            ]);
          }
        );
      },
  
      onStompError: (frame) => {
  
        console.error(frame);
  
      }
    });
  
    client.activate();
  
    stompClient.current = client;
  
    return () => {
  
      client.deactivate();
  
    };
  
  }, []);

  // SEND MESSAGE
  const handleSendMessage = () => {

    if (!messageInput.trim()) return;

    if (!stompClient.current) return;

    stompClient.current?.publish({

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

            {/* DEMO CONVERSATION */}

            <div className="p-4 border-b bg-blue-50">

              <div className="flex gap-3">

                <img
                  src={otherUser.avatar}
                  className="w-12 h-12 rounded-full"
                />

                <div>

                  <h3 className="font-semibold">
                    {otherUser.name}
                  </h3>

                  <p className="text-sm text-gray-500">
                    Macbook M3 Pro
                  </p>

                </div>
              </div>
            </div>
          </div>

          {/* CHAT */}

          <div className="md:col-span-2 bg-white flex flex-col">

            {/* HEADER */}

            <div className="p-4 border-b flex items-center gap-3">

              <img
                src={otherUser.avatar}
                className="w-10 h-10 rounded-full"
              />

              <div>

                <h3 className="font-semibold">
                  {otherUser.name}
                </h3>

                <p className="text-sm text-gray-500">
                  Macbook M3 Pro
                </p>

              </div>
            </div>

            {/* MESSAGES */}

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">

              {messages.map((msg, index) => {

                const isMe =
                  Number(msg.sender?.id) === Number(user?.id);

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
                        isMe ? 'order-2' : 'order-1'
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
                      setMessageInput(e.target.value)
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