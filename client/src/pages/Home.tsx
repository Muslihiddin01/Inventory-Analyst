
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Send, User, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";

interface Message {
  role: "user" | "bot";
  content: string;
}

export default function Home() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);

  const mutation = useMutation({
    mutationFn: async (text: string) => {
      const res = await apiRequest("POST", "/api/analyze", { input: text });
      return res.json();
    },
    onSuccess: (data) => {
      setMessages((prev) => [...prev, { role: "bot", content: data.output }]);
    },
  });

  const handleSend = () => {
    if (!input.trim() || mutation.isPending) return;
    
    const userMessage = input.trim();
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setInput("");
    mutation.mutate(userMessage);
  };

  return (
    <div className="flex flex-col h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b p-4 flex justify-between items-center bg-card">
        <h1 className="text-xl font-semibold">Medical Inventory AI</h1>
      </header>

      {/* Chat Area */}
      <ScrollArea className="flex-1 p-4 md:p-8">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.length === 0 && (
            <div className="text-center py-20 text-muted-foreground">
              <h2 className="text-2xl font-display mb-2">Welcome to Medical Inventory Assistant</h2>
              <p>Enter your stock data below to get AI-powered recommendations.</p>
            </div>
          )}
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex gap-4 ${
                msg.role === "bot" ? "bg-muted/50 p-4 rounded-lg" : ""
              }`}
            >
              <div className="w-8 h-8 rounded-full flex items-center justify-center bg-primary/10 shrink-0">
                {msg.role === "user" ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5 text-primary" />}
              </div>
              <div className="flex-1 space-y-2">
                <p className="font-semibold text-sm">
                  {msg.role === "user" ? "You" : "Assistant"}
                </p>
                <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                  {msg.content}
                </div>
              </div>
            </div>
          ))}
          {mutation.isPending && (
            <div className="flex gap-4 bg-muted/50 p-4 rounded-lg animate-pulse">
              <div className="w-8 h-8 rounded-full flex items-center justify-center bg-primary/10 shrink-0">
                <Bot className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 space-y-2">
                <p className="font-semibold text-sm">Assistant</p>
                <div className="h-4 bg-muted w-3/4 rounded" />
                <div className="h-4 bg-muted w-1/2 rounded" />
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <footer className="border-t p-4 bg-card">
        <div className="max-w-3xl mx-auto relative">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Type your inventory data here..."
            className="min-h-[60px] pr-12 resize-none"
            rows={1}
          />
          <Button
            size="icon"
            className="absolute right-2 bottom-2"
            disabled={!input.trim() || mutation.isPending}
            onClick={handleSend}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-[10px] text-center text-muted-foreground mt-2">
          AI can make mistakes. Verify important medical data.
        </p>
      </footer>
    </div>
  );
}
