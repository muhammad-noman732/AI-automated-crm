import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Sparkles, Target, DollarSign, Calendar, FileText } from "lucide-react";
import { LeadScoringModal } from "./LeadScoringModal";
import { DealScoringModal } from "./DealScoringModal";
import { SummaryModal } from "./SummaryModal";
import { QuickActions } from "./QuickActions";
import { ChatMessages } from "./ChatMessages";
import { ChatInput } from "./ChatInput";
import GoogleMeetModern from "./GoogleMeetModern";

import { useAIOperations } from "@/hooks/useAIOperations";
import { useAISettings } from "@/hooks/useAISettings";
import { useAuth } from "@/contexts/AuthContext";
import type { LeadScoreResult, DealScoreResult, SummaryResult } from "@/hooks/useAIOperations";

interface Message {
  id: string;
  type: "user" | "ai";
  content: string;
  timestamp: Date;
  actions?: Array<{ label: string; variant: "default" | "outline" | "ai"; onClick: () => void; }>;
}

const quickActions = [
  { icon: Target, label: "Score my leads", query: "AI_LEAD_SCORING" },
  { icon: DollarSign, label: "Score my deals", query: "AI_DEAL_SCORING" },
  { icon: Calendar, label: "Schedule call", query: "SCHEDULE_CALL" },
  { icon: FileText, label: "Prepare summary", query: "PREPARE_SUMMARY" },
];

export const AIAssistant = () => {
  const { user } = useAuth();
  const { isScoring, isScheduling, handleBatchScoreLeads, handleBatchScoreDeals, handleScheduleCall, handlePrepareSummary } = useAIOperations();
  const { aiSettings, isFeatureEnabled } = useAISettings();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      type: "ai",
      content: "Hello! I'm your AI sales assistant powered by Einstein AI. I can help you with lead insights, task automation, customer analysis, and much more. What would you like to know?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [scoreResults, setScoreResults] = useState<LeadScoreResult[]>([]);
  const [scoreSummary, setScoreSummary] = useState<any>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [dealScoreResults, setDealScoreResults] = useState<DealScoreResult[]>([]);
  const [dealScoreSummary, setDealScoreSummary] = useState<any>(null);
  const [showDealDetailsModal, setShowDealDetailsModal] = useState(false);
  const [summaryData, setSummaryData] = useState<SummaryResult | null>(null);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [scheduledCallData, setScheduledCallData] = useState<any>(null);
  const [meetingLink, setMeetingLink] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (message: string) => {
    if (!message.trim()) return;

    // Check if AI Chat Assistant is enabled
    if (!isFeatureEnabled('aiChatAssistant')) {
      const disabledMessage: Message = {
        id: Date.now().toString(),
        type: "ai",
        content: "AI Assistant is currently disabled. Please enable it in Settings to use AI features.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, disabledMessage]);
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: message,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    // Handle AI lead scoring
    if (message === "AI_LEAD_SCORING") {
      // Check if auto lead scoring is enabled
      if (!isFeatureEnabled('autoLeadScoring')) {
        const disabledMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          content: "Auto lead scoring is currently disabled. Please enable it in Settings to use this feature.",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, disabledMessage]);
        setIsTyping(false);
        return;
      }

      try {
        const data = await handleBatchScoreLeads();
        const summary = data.summary;
        const leads = data.leads;

        // Create chat-friendly response
        const topLeads = leads.slice(0, 3); // Show top 3 leads
        const hotLeads = leads.filter((l) => l.level === "Hot").length;
        const warmLeads = leads.filter((l) => l.level === "Warm").length;
        const coldLeads = leads.filter((l) => l.level === "Cold").length;

        const aiResponse: Message = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          content: `📊 **AI Lead Scoring Complete!**

**Summary:**
• Total Leads: ${summary.total}
• Hot Leads: ${hotLeads} 🔥
• Warm Leads: ${warmLeads} ⚡
• Cold Leads: ${coldLeads} ❄️
• Average Score: ${summary.avgScore.toFixed(1)}/100

**Top Scored Leads:**
${topLeads
  .map(
    (lead) =>
      `• Lead ${lead.id.slice(0, 8)}... - Score: ${lead.score || 0}/100 (${lead.level || "Unknown"})`
  )
  .join("\n")}

Would you like me to create follow-up tasks for your hot leads?`,
          timestamp: new Date(),
          actions: [
            {
              label: "Create Follow-up Tasks",
              variant: "ai" as const,
              onClick: () => console.log("Creating follow-up tasks"),
            },
            {
              label: "View Detailed Results",
              variant: "outline" as const,
              onClick: () => setShowDetailsModal(true),
            },
          ],
        };

        setMessages((prev) => [...prev, aiResponse]);
        setScoreResults(data.leads);
        setScoreSummary(data.summary);
      } catch (error: any) {
        const errorResponse: Message = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          content: `❌ **AI Lead Scoring Failed**

Sorry, I encountered an error while scoring your leads: ${error.message}

Please try again or contact support if the issue persists.`,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorResponse]);
      }
      setIsTyping(false);
      return;
    }

    // Handle AI deal scoring
    if (message === "AI_DEAL_SCORING") {
      // Check if auto deal scoring is enabled
      if (!isFeatureEnabled('autoDealScoring')) {
        const disabledMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          content: "Auto deal scoring is currently disabled. Please enable it in Settings to use this feature.",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, disabledMessage]);
        setIsTyping(false);
        return;
      }

      try {
        const data = await handleBatchScoreDeals();
        const summary = data.summary;
        const deals = data.deals;

        // Same logic as lead scoring but for deals
        const topDeals = deals.slice(0, 3); // Show top 3 deals
        const hotDeals = deals.filter((d) => d.level === "Hot").length;
        const warmDeals = deals.filter((d) => d.level === "Warm").length;
        const coldDeals = deals.filter((d) => d.level === "Cold").length;

        const aiResponse: Message = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          content: `💰 **AI Deal Scoring Complete!**

**Summary:**
• Total Deals: ${summary.total}
• Hot Deals: ${hotDeals} 🔥
• Warm Deals: ${warmDeals} ⚡
• Cold Deals: ${coldDeals} ❄️
• Average Score: ${summary.avgScore.toFixed(1)}/100

**Top Scored Deals:**
${topDeals
  .map(
    (deal) =>
      `• Deal ${deal.id.slice(0, 8)}... - Score: ${deal.score || 0}/100 (${deal.level || "Unknown"})`
  )
  .join("\n")}

Would you like me to create follow-up tasks for your hot deals?`,
          timestamp: new Date(),
          actions: [
            {
              label: "Create Follow-up Tasks",
              variant: "ai" as const,
              onClick: () => console.log("Creating follow-up tasks"),
            },
            {
              label: "View Detailed Results",
              variant: "outline" as const,
              onClick: () => setShowDealDetailsModal(true),
            },
          ],
        };

        setMessages((prev) => [...prev, aiResponse]);
        setDealScoreResults(data.deals);
        setDealScoreSummary(data.summary);
      } catch (error: any) {
        const errorResponse: Message = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          content: `❌ **AI Deal Scoring Failed**

Sorry, I encountered an error while scoring your deals: ${error.message}

Please try again or contact support if the issue persists.`,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorResponse]);
      }
      setIsTyping(false);
      return;
    }

    // Handle schedule call
    if (message === "SCHEDULE_CALL") {
      // Check if smart call scheduling is enabled
      if (!isFeatureEnabled('smartCallScheduling')) {
        const disabledMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          content: "Smart call scheduling is currently disabled. Please enable it in Settings to use this feature.",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, disabledMessage]);
        setIsTyping(false);
        return;
      }

      try {
        const data = await handleScheduleCall();
        const { lead, contactName, timeSlots, calendarEvent, emailSent } = data;
        
        // Store the scheduled call data for Google Meet creation
        setScheduledCallData({
          lead,
          contactName,
          timeSlots,
          emailSent
        });

        const aiResponse: Message = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          content: `📞 **Call Scheduled Successfully!**

**Meeting Details:**
• **Contact:** ${contactName}
• **Company:** ${lead.company || "No company"}
• **AI Score:** ${lead.ai_score || 0}/100
• **Scheduled Time:** ${new Date(timeSlots[0]).toLocaleString()}
• **Meeting Link:** ⏳ Not created yet

**Email Status:** ⏳ Will send after meeting creation

The meeting invitation has been sent to the contact's email.`,
          timestamp: new Date(),
          actions: [
            {
              label: meetingLink ? "Join Meeting" : "Create Google Meet",
              variant: "ai" as const,
              onClick: () => {
                if (meetingLink) {
                  window.open(meetingLink, '_blank');
                } else {
                  // This will be handled by the GoogleMeetModern component
                  console.log("Creating Google Meet...");
                }
              },
            },
            {
              label: "Reschedule Call",
              variant: "outline" as const,
              onClick: () => console.log("Rescheduling call"),
            },
          ],
        };

        setMessages((prev) => [...prev, aiResponse]);
      } catch (error: any) {
        console.error('Schedule call error:', error);
        const errorResponse: Message = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          content: `❌ **Failed to Schedule Call**

Sorry, I encountered an error: ${error.message}

**Possible solutions:**
• Make sure you have created some leads or deals
• Check your internet connection
• Try again in a few moments

If the problem persists, please contact support.`,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorResponse]);
      }
      setIsTyping(false);
      return;
    }

    // Handle prepare summary
    if (message === "PREPARE_SUMMARY") {
      // Check if auto summary generation is enabled
      if (!isFeatureEnabled('autoSummaryGeneration')) {
        const disabledMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          content: "Auto summary generation is currently disabled. Please enable it in Settings to use this feature.",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, disabledMessage]);
        setIsTyping(false);
        return;
      }

      try {
        const data = await handlePrepareSummary();
        
        const aiResponse: Message = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          content: `📊 **CRM Summary Report**

**📈 Lead Performance:**
• Total Leads: ${data.leads.total}
• Hot Leads: ${data.leads.hot} 🔥
• Warm Leads: ${data.leads.warm} ⚡
• Cold Leads: ${data.leads.cold} ❄️
• Average Score: ${data.leads.avgScore.toFixed(1)}/100

**💰 Deal Pipeline:**
• Total Deals: ${data.deals.total}
• Pipeline Value: $${data.deals.totalValue.toLocaleString()}
• Average Deal Size: $${data.deals.avgValue.toLocaleString()}
• Average Probability: ${data.deals.avgProbability.toFixed(1)}%
• Closing Soon: ${data.deals.closingSoon.length} deals

**📅 Activity Overview:**
• Recent Events: ${data.activities.recentEvents.length}
• Upcoming Events: ${data.activities.upcomingEvents.length}
• Pending Tasks: ${data.activities.pendingTasks.length}
• Completed Tasks: ${data.activities.completedTasks.length}

**🎯 AI Insights:**
${data.insights.recommendations.map(rec => `• ${rec}`).join('\n')}

**Focus Areas:**
${data.insights.focusAreas.map(area => `• ${area}`).join('\n')}

**Opportunities:**
${data.insights.opportunities.map(opp => `• ${opp}`).join('\n')}

**Risks to Monitor:**
${data.insights.risks.map(risk => `• ${risk}`).join('\n')}`,
          timestamp: new Date(),
          actions: [
            {
              label: "View Detailed Report",
              variant: "ai" as const,
              onClick: () => setShowSummaryModal(true),
            },
            {
              label: "Export Report",
              variant: "outline" as const,
              onClick: () => console.log("Exporting report"),
            },
          ],
        };
        
        setMessages((prev) => [...prev, aiResponse]);
        setSummaryData(data);
      } catch (error: any) {
        const errorResponse: Message = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          content: `❌ **Failed to Prepare Summary**

Sorry, I encountered an error: ${error.message}

Please try again or check your data.`,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorResponse]);
      }
      setIsTyping(false);
      return;
    }

    // Handle other messages with real AI chat
    try {
      const res = await fetch('https://nxfppeyhjutuaoicgaug.supabase.co/functions/v1/ai-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          message,
          user_id: user?.id 
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const reader = res.body?.getReader();
      if (!reader) {
        throw new Error('No response body');
      }

      let fullResponse = '';
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        
        // Parse Groq streaming JSON response
        const lines = chunk.split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const jsonStr = line.slice(6); // Remove 'data: ' prefix
              if (jsonStr.trim() === '[DONE]') continue;
              
              const jsonData = JSON.parse(jsonStr);
              const content = jsonData.choices?.[0]?.delta?.content;
              
              if (content) {
                fullResponse += content;
                // Update the message in real-time
                const aiMessage: Message = {
                  id: (Date.now() + 1).toString(),
                  type: "ai",
                  content: fullResponse,
                  timestamp: new Date(),
                  actions: [
                    {
                      label: "Get More Details",
                      variant: "outline" as const,
                      onClick: () => console.log("Get More Details clicked"),
                    },
                  ],
                };
                setMessages((prev) => {
                  const newMessages = [...prev];
                  const lastMessage = newMessages[newMessages.length - 1];
                  if (lastMessage && lastMessage.type === "ai") {
                    lastMessage.content = fullResponse;
                  } else {
                    newMessages.push(aiMessage);
                  }
                  return newMessages;
                });
              }
            } catch (parseError) {
              console.log('Failed to parse JSON chunk:', line);
            }
          }
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "ai",
        content: "Sorry, I encountered an error while processing your request. Please try again.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickAction = (query: string) => {
    handleSend(query);
  };

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader className="border-b">
        <CardTitle className="flex items-center gap-2">
          <div className="p-2 rounded-full bg-ai-primary/10">
            <Sparkles className="h-5 w-5 text-ai-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              Einstein AI Assistant
              <Badge variant="secondary" className="bg-ai-secondary text-ai-primary text-xs">
                <Sparkles className="h-3 w-3 mr-1" />
                LIVE
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground font-normal">
              Powered by Salesforce Einstein
            </p>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col p-0">
        {/* Quick Actions */}
        <QuickActions
          actions={quickActions}
          onActionClick={handleQuickAction}
          isScoring={isScoring}
          isScheduling={isScheduling}
          aiSettings={aiSettings}
        />
        {/* Messages */}
        <ChatMessages
          messages={messages}
          isTyping={isTyping}
          messagesEndRef={messagesEndRef}
          scheduledCallData={scheduledCallData}
          onMeetCreated={async (meetLink: string) => {
            setMeetingLink(meetLink);
            
            // Send email with meeting link
            if (scheduledCallData?.lead?.contacts?.email) {
              console.log('📧 Sending email to:', scheduledCallData.lead.contacts.email);
              console.log('📧 Meeting link:', meetLink);
              console.log('📧 Contact name:', `${scheduledCallData.lead.contacts.first_name} ${scheduledCallData.lead.contacts.last_name}`);
              
              try {
                const emailResponse = await fetch(
                  `https://nxfppeyhjutuaoicgaug.supabase.co/functions/v1/send-meeting-email`,
                  {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im54ZnBwZXloanV0dWFvaWNnYXVnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTI3MzM0ODgsImV4cCI6MjA2ODMwOTQ4OH0.SIH3XrvIQ0VwRAJxwzmo-jH7Lt7QOcL-bkGrXJU-4rU`,
                    },
                    body: JSON.stringify({
                      toEmail: scheduledCallData.lead.contacts.email,
                      meetingTitle: `Call with ${scheduledCallData.lead.contacts.first_name || scheduledCallData.lead.title}`,
                      meetingTime: scheduledCallData.timeSlots[0],
                      meetingLink: meetLink,
                      contactName: `${scheduledCallData.lead.contacts.first_name} ${scheduledCallData.lead.contacts.last_name}`
                    }),
                  }
                );
                
                const emailData = await emailResponse.json();
                console.log('✅ Email sent successfully:', emailData);
                console.log('📧 Email sent to:', scheduledCallData.lead.contacts.email);
              } catch (error) {
                console.error('Failed to send email with meeting link:', error);
              }
            }
            
            // Update the last message to show the meeting link
            setMessages(prev => {
              const newMessages = [...prev];
              const lastMessage = newMessages[newMessages.length - 1];
              if (lastMessage && lastMessage.type === 'ai') {
                lastMessage.content = lastMessage.content.replace(
                  '• **Meeting Link:** ⏳ Not created yet',
                  `• **Meeting Link:** ✅ ${meetLink}`
                );
                lastMessage.content = lastMessage.content.replace(
                  '• **Email Status:** ❌ Failed to send',
                  '• **Email Status:** ✅ Sent with meeting link'
                );
                lastMessage.actions = [
                  {
                    label: "Join Meeting",
                    variant: "ai" as const,
                    onClick: () => window.open(meetLink, '_blank'),
                  },
                  {
                    label: "Reschedule Call",
                    variant: "outline" as const,
                    onClick: () => console.log("Rescheduling call"),
                  },
                ];
              }
              return newMessages;
            });
          }}
          onMeetError={(error: string) => {
            console.error('Google Meet creation failed:', error);
            // Update the last message to show the error
            setMessages(prev => {
              const newMessages = [...prev];
              const lastMessage = newMessages[newMessages.length - 1];
              if (lastMessage && lastMessage.type === 'ai') {
                lastMessage.content = lastMessage.content.replace(
                  '• **Meeting Link:** Not created yet',
                  '• **Meeting Link:** ❌ Failed to create'
                );
                // Also update the button to show "Create Google Meet" again
                lastMessage.actions = [
                  {
                    label: "Create Google Meet",
                    variant: "ai" as const,
                    onClick: () => {
                      console.log("Creating Google Meet...");
                    },
                  },
                  {
                    label: "Reschedule Call",
                    variant: "outline" as const,
                    onClick: () => console.log("Rescheduling call"),
                  },
                ];
              }
              return newMessages;
            });
          }}
        />
        <Separator />
        {/* Input */}
        <ChatInput
          input={input}
          setInput={setInput}
          onSend={() => handleSend(input)}
          isTyping={isTyping}
        />
      </CardContent>
      {/* Lead Scoring Modal */}
      <LeadScoringModal
        open={showDetailsModal}
        onOpenChange={setShowDetailsModal}
        scoreResults={scoreResults}
        scoreSummary={scoreSummary}
      />
      {/* Deal Scoring Modal */}
      <DealScoringModal
        open={showDealDetailsModal}
        onOpenChange={setShowDealDetailsModal}
        scoreResults={dealScoreResults}
        scoreSummary={dealScoreSummary}
      />
      {/* Summary Modal */}
      <SummaryModal
        open={showSummaryModal}
        onOpenChange={setShowSummaryModal}
        summaryData={summaryData}
      />
      


    </Card>
  );
};
