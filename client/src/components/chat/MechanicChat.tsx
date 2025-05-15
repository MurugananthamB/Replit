import { useState, useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Send, X, User } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

interface MechanicChatProps {
  serviceRequestId: number;
  isOpen: boolean;
  onClose: () => void;
}

interface ChatMessage {
  id: number;
  serviceRequestId: number;
  senderId: number;
  receiverId: number;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function MechanicChat({ serviceRequestId, isOpen, onClose }: MechanicChatProps) {
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  
  // Get user info
  const { data: userData } = useQuery({
    queryKey: ["/api/auth/user"],
  });
  
  const currentUserId = userData?.user?.id;
  
  // Fetch chat history
  const { data: messages, isLoading, refetch } = useQuery({
    queryKey: ["/api/chat", serviceRequestId],
    enabled: isOpen && !!serviceRequestId,
    queryFn: async () => {
      const res = await fetch(`/api/chat/${serviceRequestId}`);
      if (!res.ok) throw new Error("Failed to fetch chat messages");
      return await res.json() as ChatMessage[];
    },
  });
  
  // Send message mutation
  const sendMessage = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest("POST", `/api/chat/${serviceRequestId}`, { message });
      return await response.json();
    },
    onSuccess: (data) => {
      refetch();
      queryClient.invalidateQueries({ queryKey: ["/api/chat", serviceRequestId] });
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
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    
    sendMessage.mutate(newMessage);
    setNewMessage("");
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md max-h-[80vh] flex flex-col">
        <DialogHeader className="border-b pb-3">
          <DialogTitle className="flex items-center">
            <User className="h-5 w-5 mr-2" />
            Chat with Mechanic
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto py-4 space-y-3" style={{ maxHeight: '60vh' }}>
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className={`flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'}`}>
                <Skeleton className={`h-12 w-4/5 rounded-xl ${i % 2 === 0 ? 'rounded-br-none' : 'rounded-bl-none'}`} />
              </div>
            ))
          ) : messages && messages.length > 0 ? (
            messages.map((message) => {
              const isOwnMessage = message.senderId === currentUserId;
              return (
                <div key={message.id} className={isOwnMessage ? "chat-bubble chat-bubble-user" : "chat-bubble chat-bubble-other"}>
                  <div>{message.message}</div>
                  <div className={`text-[10px] mt-1 ${isOwnMessage ? 'text-white/70' : 'text-neutral-500'}`}>
                    {formatRelativeTime(message.createdAt)}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-8 text-neutral-500">
              <p>No messages yet. Start the conversation!</p>
            </div>
          )}
          {sendMessage.isPending && (
            <div className="chat-bubble chat-bubble-user flex items-center space-x-1">
              <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
              <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        
        <form onSubmit={handleSendMessage} className="pt-3 border-t border-neutral-100 flex items-center mt-auto">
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
            disabled={sendMessage.isPending || !newMessage.trim()}
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
