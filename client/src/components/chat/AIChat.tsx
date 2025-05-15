import { useState, useEffect, useRef } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Send, X, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

interface AIChatProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ChatMessage {
  id: number;
  sessionId: number;
  isUser: boolean;
  message: string;
  createdAt: string;
}

export default function AIChat({ isOpen, onClose }: AIChatProps) {
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  // Fetch chat history
  const { data: chatData, isLoading, refetch } = useQuery({
    queryKey: ["/api/ai-chat"],
    enabled: isOpen,
    queryFn: async () => {
      const res = await fetch("/api/ai-chat");
      if (!res.ok) throw new Error("Failed to fetch chat history");
      return await res.json();
    },
  });
  
  // Send message mutation
  const sendMessage = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest("POST", "/api/ai-chat", { message });
      return await response.json();
    },
    onSuccess: () => {
      refetch();
    },
  });

  useEffect(() => {
    if (isOpen) {
      // Focus the input field when the chat opens
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  useEffect(() => {
    // Scroll to bottom whenever messages change
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatData]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === "") return;
    
    sendMessage.mutate(newMessage);
    setNewMessage("");
  };

  const messages = chatData?.messages || [];

  if (!isOpen) return null;
  
  return (
    <div className="fixed bottom-20 lg:bottom-6 right-6 z-40 bg-white rounded-xl shadow-lg w-80 sm:w-96 max-h-[70vh] flex flex-col">
      <div className="p-3 border-b border-neutral-100 flex justify-between items-center bg-primary text-white rounded-t-xl">
        <div className="flex items-center">
          <Bot className="h-5 w-5 mr-2" />
          <h3 className="font-semibold">NiMuLo Assistant</h3>
        </div>
        <button
          onClick={onClose}
          className="text-white/70 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-3 space-y-3" style={{ maxHeight: '400px' }}>
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={`flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'}`}>
              <Skeleton className={`h-12 w-4/5 rounded-xl ${i % 2 === 0 ? 'rounded-br-none' : 'rounded-bl-none'}`} />
            </div>
          ))
        ) : messages.length > 0 ? (
          messages.map((message: ChatMessage) => (
            <div key={message.id} className={message.isUser ? "chat-bubble chat-bubble-user" : "chat-bubble chat-bubble-ai"}>
              {message.message}
            </div>
          ))
        ) : (
          <div className="text-center py-4 text-neutral-500">
            <Bot className="h-8 w-8 mx-auto mb-2 text-neutral-400" />
            <p>How can I help you with your vehicle today?</p>
          </div>
        )}
        {sendMessage.isPending && (
          <div className="chat-bubble chat-bubble-ai flex items-center space-x-1">
            <div className="w-2 h-2 bg-neutral-300 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
            <div className="w-2 h-2 bg-neutral-300 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-2 h-2 bg-neutral-300 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      <form onSubmit={handleSendMessage} className="p-3 border-t border-neutral-100 flex items-center">
        <Input
          type="text"
          placeholder="Type your message..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          className="flex-1"
          ref={inputRef}
          disabled={sendMessage.isPending}
        />
        <Button 
          type="submit" 
          size="icon" 
          className="ml-2" 
          disabled={sendMessage.isPending || newMessage.trim() === ""}
        >
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
