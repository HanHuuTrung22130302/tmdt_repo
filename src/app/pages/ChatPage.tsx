import { useState } from 'react';
import { Send, Search, Image, Paperclip } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function ChatPage() {
  const { user } = useApp();
  const [selectedConversation, setSelectedConversation] = useState<string | null>('1');
  const [messageInput, setMessageInput] = useState('');

  // Mock conversations
  const conversations = [
    {
      id: '1',
      listing: {
        id: '1',
        title: 'MacBook Pro M3 Pro 14 inch 2024',
        image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800'
      },
      otherUser: {
        name: 'Lê Văn Minh',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=user2',
        online: true
      },
      lastMessage: 'Máy còn bảo hành không bạn?',
      lastMessageTime: '2 phút trước',
      unread: 2
    },
    {
      id: '2',
      listing: {
        id: '2',
        title: 'Dell XPS 15 9520',
        image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800'
      },
      otherUser: {
        name: 'Phạm Thị Lan',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=user3',
        online: false
      },
      lastMessage: 'Cảm ơn bạn nhé!',
      lastMessageTime: '1 giờ trước',
      unread: 0
    }
  ];

  const mockMessages = [
    {
      id: '1',
      senderId: '3',
      content: 'Chào bạn, mình quan tâm đến chiếc MacBook này',
      timestamp: new Date('2024-05-05T14:30:00'),
      isMe: false
    },
    {
      id: '2',
      senderId: user?.id || '2',
      content: 'Chào bạn! Máy còn rất mới, mình chỉ dùng được 3 tháng thôi',
      timestamp: new Date('2024-05-05T14:31:00'),
      isMe: true
    },
    {
      id: '3',
      senderId: '3',
      content: 'Bạn có thể test máy trước khi mua được không?',
      timestamp: new Date('2024-05-05T14:32:00'),
      isMe: false
    },
    {
      id: '4',
      senderId: user?.id || '2',
      content: 'Được chứ! Bạn có thể qua xem máy bất cứ lúc nào',
      timestamp: new Date('2024-05-05T14:33:00'),
      isMe: true
    },
    {
      id: '5',
      senderId: '3',
      content: 'Máy còn bảo hành không bạn?',
      timestamp: new Date('2024-05-05T14:35:00'),
      isMe: false
    }
  ];

  const handleSendMessage = () => {
    if (messageInput.trim()) {
      console.log('Sending message:', messageInput);
      setMessageInput('');
    }
  };

  const selectedConv = conversations.find(c => c.id === selectedConversation);

  return (
    <div className="h-[calc(100vh-64px)] bg-gray-50">
      <div className="max-w-7xl mx-auto h-full">
        <div className="grid grid-cols-1 md:grid-cols-3 h-full">
          {/* Conversations List */}
          <div className="bg-white border-r flex flex-col">
            {/* Header */}
            <div className="p-4 border-b">
              <h2 className="font-semibold text-gray-900 mb-3">Tin nhắn</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Tìm kiếm cuộc trò chuyện..."
                  className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto">
              {conversations.map(conv => (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConversation(conv.id)}
                  className={`w-full p-4 border-b hover:bg-gray-50 transition-colors text-left ${
                    selectedConversation === conv.id ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="flex gap-3">
                    <div className="relative flex-shrink-0">
                      <img
                        src={conv.otherUser.avatar}
                        alt={conv.otherUser.name}
                        className="w-12 h-12 rounded-full"
                      />
                      {conv.otherUser.online && (
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-semibold text-gray-900 truncate">
                          {conv.otherUser.name}
                        </h3>
                        <span className="text-xs text-gray-500 flex-shrink-0">
                          {conv.lastMessageTime}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 truncate mb-1">
                        {conv.listing.title}
                      </p>
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500 truncate">
                          {conv.lastMessage}
                        </p>
                        {conv.unread > 0 && (
                          <span className="flex-shrink-0 ml-2 px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full">
                            {conv.unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Chat Window */}
          {selectedConv ? (
            <div className="md:col-span-2 bg-white flex flex-col">
              {/* Chat Header */}
              <div className="p-4 border-b flex items-center gap-3">
                <img
                  src={selectedConv.otherUser.avatar}
                  alt={selectedConv.otherUser.name}
                  className="w-10 h-10 rounded-full"
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{selectedConv.otherUser.name}</h3>
                  <p className="text-sm text-gray-600 truncate">{selectedConv.listing.title}</p>
                </div>
                <div className="flex gap-2">
                  <img
                    src={selectedConv.listing.image}
                    alt={selectedConv.listing.title}
                    className="w-12 h-12 rounded object-cover"
                  />
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                {mockMessages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] ${msg.isMe ? 'order-2' : 'order-1'}`}>
                      {!msg.isMe && (
                        <div className="text-xs text-gray-500 mb-1">
                          {selectedConv.otherUser.name}
                        </div>
                      )}
                      <div
                        className={`px-4 py-2 rounded-2xl ${
                          msg.isMe
                            ? 'bg-blue-600 text-white'
                            : 'bg-white border border-gray-200 text-gray-900'
                        }`}
                      >
                        <p>{msg.content}</p>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {msg.timestamp.toLocaleTimeString('vi-VN', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Input */}
              <div className="p-4 border-t bg-white">
                <div className="flex items-end gap-2">
                  <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors">
                    <Image className="w-5 h-5" />
                  </button>
                  <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors">
                    <Paperclip className="w-5 h-5" />
                  </button>
                  <div className="flex-1">
                    <textarea
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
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
                    disabled={!messageInput.trim()}
                    className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="md:col-span-2 bg-white flex items-center justify-center">
              <div className="text-center text-gray-500">
                <div className="text-6xl mb-4">💬</div>
                <p>Chọn một cuộc trò chuyện để bắt đầu</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
