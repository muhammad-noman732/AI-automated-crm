import { Button } from "@/components/ui/button";
import { Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";
import GoogleMeetModern from "../calendar/GoogleMeetModern";

interface Message {
  id: string;
  type: "user" | "ai";
  content: string;
  timestamp: Date;
  actions?: Array<{
    label: string;
    variant: "default" | "outline" | "ai";
    onClick: () => void;
  }>;
}

interface ChatMessagesProps {
  messages: Message[];
  isTyping: boolean;
  messagesEndRef: React.RefObject<HTMLDivElement>;
  scheduledCallData?: any;
  onMeetCreated?: (meetLink: string) => void;
  onMeetError?: (error: string) => void;
}

export const ChatMessages = ({ messages, isTyping, messagesEndRef, scheduledCallData, onMeetCreated, onMeetError }: ChatMessagesProps) => {
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((message) => (
        <div
          key={message.id}
          className={cn(
            "flex gap-3",
            message.type === "user" ? "justify-end" : "justify-start"
          )}
        >
          {message.type === "ai" && (
            <div className="w-8 h-8 rounded-full bg-ai-primary/10 flex items-center justify-center flex-shrink-0">
              <Bot className="h-4 w-4 text-ai-primary" />
            </div>
          )}
          
          <div className={cn(
            "max-w-[70%] space-y-2",
            message.type === "user" ? "items-end" : "items-start"
          )}>
            <div className={cn(
              "p-3 rounded-lg text-sm",
              message.type === "user" 
                ? "bg-primary text-primary-foreground ml-auto" 
                : "bg-muted"
            )}>
              <div className="whitespace-pre-wrap">{message.content}</div>
            </div>
            
            {message.actions && (
              <div className="flex gap-2 flex-wrap">
                {message.actions.map((action, index) => (
                  <Button
                    key={index}
                    variant={action.variant}
                    size="sm"
                    onClick={action.onClick}
                    className="text-xs"
                  >
                    {action.label}
                  </Button>
                ))}
                
                {/* Show GoogleMeetModern component for schedule call messages */}
                {scheduledCallData && 
                 message.content.includes("Call Scheduled Successfully") && 
                 message.content.includes("⏳ Not created yet") && (
                  <div className="w-full mt-2">
                    <GoogleMeetModern
                      eventId={scheduledCallData.lead.id}
                      onMeetCreated={onMeetCreated}
                      onMeetError={onMeetError}
                      disabled={false}
                    />
                  </div>
                )}
              </div>
            )}
            
            <div className="text-xs text-muted-foreground">
              {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>

          {message.type === "user" && (
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <User className="h-4 w-4 text-primary" />
            </div>
          )}
        </div>
      ))}
      
      {isTyping && (
        <div className="flex gap-3 justify-start">
          <div className="w-8 h-8 rounded-full bg-ai-primary/10 flex items-center justify-center flex-shrink-0">
            <Bot className="h-4 w-4 text-ai-primary" />
          </div>
          <div className="bg-muted p-3 rounded-lg">
            <div className="flex gap-1">
              <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
              <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
            </div>
          </div>
        </div>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
}; 