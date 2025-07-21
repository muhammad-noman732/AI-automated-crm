import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Send, Bot, User, Sparkles, Calendar, Phone, Users, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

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

const quickActions = [
  { icon: Users, label: "Show my leads", query: "Show me my leads that need follow-up today" },
  { icon: Calendar, label: "Schedule call", query: "Schedule a call with my highest-value lead this week" },
  { icon: FileText, label: "Prepare summary", query: "Prepare a customer success summary for Acme Corp" },
  { icon: Phone, label: "Contact insights", query: "Show me engagement trends for my top 5 prospects" },
];

const mockResponses = {
  "Show me my leads that need follow-up today": {
    content: "I found 5 leads that need immediate follow-up:\n\n• **Sarah Johnson (TechCorp)** - Last contact: 2 days ago, Score: 95/100\n• **Michael Chen (Innovation Labs)** - Last contact: 3 days ago, Score: 78/100\n• **Emily Davis (Future Systems)** - Last contact: 1 day ago, Score: 85/100\n\nAll have shown recent engagement. Would you like me to draft personalized follow-up emails?",
    actions: [
      { label: "Draft Emails", variant: "ai" as const },
      { label: "Schedule Calls", variant: "outline" as const },
    ]
  },
  "Schedule a call with my highest-value lead this week": {
    content: "Your highest-value lead is **Sarah Johnson from TechCorp Inc** (Deal value: $58,000, Score: 95/100).\n\nI've analyzed her calendar preferences and suggest:\n• **Thursday 2:00 PM EST** - High availability window\n• **Friday 10:00 AM EST** - Alternative option\n\nShe typically responds well to calls following email touchpoints. Should I send a calendar invite?",
    actions: [
      { label: "Send Calendar Invite", variant: "ai" as const },
      { label: "Draft Pre-call Email", variant: "outline" as const },
    ]
  },
  "Prepare a customer success summary for Acme Corp": {
    content: "**Acme Corp Customer Success Summary**\n\n📊 **Key Metrics:**\n• Account Value: $125,000 (15% increase YoY)\n• Support Tickets: 3 (avg resolution: 4.2 hours)\n• Feature Adoption: 78% (above average)\n• NPS Score: 9/10\n\n🎯 **Recent Achievements:**\n• Completed Q4 rollout ahead of schedule\n• Increased user engagement by 34%\n• Zero critical issues in past 90 days\n\n💡 **Expansion Opportunities:**\n• Advanced Analytics Module ($25K ARR)\n• Additional user licenses (50 users)\n\nReady to present or need additional details?",
    actions: [
      { label: "Generate Full Report", variant: "ai" as const },
      { label: "Schedule Review Call", variant: "outline" as const },
    ]
  },
  "Show me engagement trends for my top 5 prospects": {
    content: "**Top 5 Prospect Engagement Analysis**\n\n📈 **Trending Up:**\n• **TechCorp Inc** - 300% email open rate increase\n• **Innovation Labs** - 5 demo requests this month\n• **Future Systems** - Downloaded 3 whitepapers\n\n📊 **Stable Engagement:**\n• **Smart Solutions** - Consistent website visits\n• **Digital Dynamics** - Regular social media interactions\n\n🔥 **AI Insight:** TechCorp and Future Systems show buying signals. Recommend immediate outreach with personalized proposals.",
    actions: [
      { label: "Create Proposals", variant: "ai" as const },
      { label: "Set Follow-up Tasks", variant: "outline" as const },
    ]
  }
};

export const AIAssistant = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      type: "ai",
      content: "Hello! I'm your AI sales assistant powered by Einstein AI. I can help you with lead insights, task automation, customer analysis, and much more. What would you like to know?",
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (message: string) => {
    if (!message.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: message,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    // Simulate AI response delay
    setTimeout(() => {
      const response = mockResponses[message as keyof typeof mockResponses] || {
        content: "I understand your request. Based on your Salesforce data, I'm analyzing the best approach. This is a demo response - in a real implementation, I would connect to your actual CRM data and provide personalized insights using Einstein AI capabilities.",
        actions: [
          { label: "Get More Details", variant: "outline" as const },
        ]
      };

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "ai",
        content: response.content,
        timestamp: new Date(),
        actions: response.actions?.map(action => ({
          ...action,
          onClick: () => console.log(`Action clicked: ${action.label}`)
        }))
      };

      setMessages(prev => [...prev, aiMessage]);
      setIsTyping(false);
    }, 1500);
  };

  const handleQuickAction = (query: string) => {
    handleSend(query);
  };

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader className="border-b">
        <CardTitle className="flex items-center gap-2">
          <div className="p-2 rounded-full bg-ai-primary/10">
            <Bot className="h-5 w-5 text-ai-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              Einstein AI Assistant
              <Badge variant="secondary" className="bg-ai-secondary text-ai-primary text-xs">
                <Sparkles className="h-3 w-3 mr-1" />
                LIVE
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground font-normal">Powered by Salesforce Einstein</p>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0">
        {/* Quick Actions */}
        <div className="p-4 border-b bg-muted/30">
          <p className="text-sm text-muted-foreground mb-3">Quick Actions:</p>
          <div className="grid grid-cols-2 gap-2">
            {quickActions.map((action, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                className="justify-start gap-2 text-xs h-8"
                onClick={() => handleQuickAction(action.query)}
              >
                <action.icon className="h-3 w-3" />
                {action.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Messages */}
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

        <Separator />

        {/* Input */}
        <div className="p-4">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about leads, deals, customers, or request AI insights..."
              onKeyPress={(e) => e.key === "Enter" && handleSend(input)}
              className="flex-1"
            />
            <Button 
              onClick={() => handleSend(input)}
              disabled={!input.trim() || isTyping}
              variant="ai"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};