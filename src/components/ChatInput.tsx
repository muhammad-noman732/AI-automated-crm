import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send } from "lucide-react";

interface ChatInputProps {
  input: string;
  setInput: (value: string) => void;
  onSend: () => void;
  isTyping: boolean;
}

export const ChatInput = ({ input, setInput, onSend, isTyping }: ChatInputProps) => {
  return (
    <div className="p-4">
      <div className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about leads, deals, customers, or request AI insights..."
          onKeyPress={(e) => e.key === "Enter" && onSend()}
          className="flex-1"
        />
        <Button 
          onClick={onSend} 
          disabled={!input.trim() || isTyping} 
          variant="ai"
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}; 