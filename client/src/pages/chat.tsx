import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Send, Video, MoreHorizontal, Heart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Message {
  id: string;
  content: string;
  senderId: string;
  createdAt: string;
}

interface User {
  id: string;
  fullName: string;
  profileImages: string[];
}

import { type Screen } from "@/App";

interface ChatPageProps {
  onNavigate: (screen: Screen) => void;
}

export default function ChatPage({ onNavigate }: ChatPageProps) {
  const [newMessage, setNewMessage] = useState("");
  const [matchId, setMatchId] = useState<string | null>(null);
  const [otherUser, setOtherUser] = useState<User | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  useEffect(() => {
    const storedMatchId = sessionStorage.getItem('activeMatchId');
    const storedUser = sessionStorage.getItem('activeMatchUser');
    
    if (storedMatchId && storedUser) {
      setMatchId(storedMatchId);
      setOtherUser(JSON.parse(storedUser));
    } else {
      onNavigate('matches');
    }
  }, [onNavigate]);

  const { data: messages = [] } = useQuery<Message[]>({
    queryKey: [`/api/matches/${matchId}/messages`],
    enabled: !!matchId,
    refetchInterval: 3000, // Poll for new messages
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await fetch(`/api/matches/${matchId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to send message');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/matches/${matchId}/messages`] });
      setNewMessage("");
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !matchId) return;
    sendMessageMutation.mutate(newMessage.trim());
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setNewMessage(e.target.value);
    
    // Auto-resize textarea
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  if (!otherUser || !matchId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Loading chat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Chat Header */}
      <div className="px-4 py-4 bg-white border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate('matches')}
            className="p-1"
          >
            <ArrowLeft className="w-6 h-6 text-gray-900" />
          </Button>
          <div 
            className="w-10 h-10 rounded-full bg-cover bg-center"
            style={{
              backgroundImage: otherUser.profileImages?.[0] 
                ? `url(${otherUser.profileImages[0]})` 
                : `url(https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=200&h=200&fit=crop&crop=face)`
            }}
          />
          <div>
            <h3 className="font-semibold text-gray-900">{otherUser.fullName}</h3>
            <p className="text-xs text-green-500">Online now</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="sm" className="p-2 text-gray-500 hover:text-primary">
            <Video className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="sm" className="p-2 text-gray-500 hover:text-primary">
            <MoreHorizontal className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Match Notification */}
      <div className="px-4 py-6 text-center border-b border-gray-100">
        <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center mx-auto mb-3">
          <Heart className="w-8 h-8 text-white" fill="currentColor" />
        </div>
        <h3 className="font-semibold text-gray-900 mb-1">It's a Match!</h3>
        <p className="text-sm text-gray-500">You and {otherUser.fullName.split(' ')[0]} liked each other</p>
      </div>

      {/* Messages */}
      <div className="flex-1 px-4 py-4 space-y-4 overflow-y-auto" style={{ maxHeight: "calc(100vh - 240px)" }}>
        {messages.map((message: Message, index: number) => {
          const isOwnMessage = message.senderId !== otherUser.id;
          
          return (
            <div
              key={message.id}
              className={`flex items-end space-x-2 ${isOwnMessage ? 'justify-end' : ''}`}
            >
              {!isOwnMessage && (
                <div 
                  className="w-8 h-8 rounded-full bg-cover bg-center flex-shrink-0"
                  style={{
                    backgroundImage: otherUser.profileImages?.[0] 
                      ? `url(${otherUser.profileImages[0]})` 
                      : `url(https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=100&h=100&fit=crop&crop=face)`
                  }}
                />
              )}
              
              <div className={`max-w-xs ${isOwnMessage ? 'order-1' : ''}`}>
                <div
                  className={`rounded-2xl px-4 py-2 ${
                    isOwnMessage
                      ? 'bg-primary text-white rounded-br-md'
                      : 'bg-gray-100 text-gray-900 rounded-bl-md'
                  }`}
                >
                  <p className="text-sm">{message.content}</p>
                </div>
                <p
                  className={`text-xs text-gray-500 mt-1 ${
                    isOwnMessage ? 'text-right mr-2' : 'ml-2'
                  }`}
                >
                  {formatTime(message.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
        
        {sendMessageMutation.isPending && (
          <div className="flex items-end justify-end space-x-2">
            <div className="max-w-xs">
              <div className="bg-primary rounded-2xl rounded-br-md px-4 py-2">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 border-t border-gray-100 bg-white">
        <div className="flex items-end space-x-3">
          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              placeholder="Type a message..."
              value={newMessage}
              onChange={handleTextareaChange}
              onKeyPress={handleKeyPress}
              rows={1}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl resize-none focus:border-primary focus:outline-none transition-colors min-h-[48px] max-h-32"
              style={{ height: 'auto' }}
            />
          </div>
          <Button
            onClick={handleSendMessage}
            disabled={!newMessage.trim() || sendMessageMutation.isPending}
            className="w-12 h-12 bg-primary rounded-full flex items-center justify-center hover:bg-opacity-90 transition-colors"
          >
            <Send className="w-5 h-5 text-white" />
          </Button>
        </div>
      </div>
    </div>
  );
}
