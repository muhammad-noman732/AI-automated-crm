import { AIAssistant } from "@/components/features/assistant/AIAssistant";

export default function AssistantPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">AI Assistant</h1>
        <p className="text-muted-foreground">Your intelligent CRM companion powered by AI insights</p>
      </div>
      
      {/* Main AI Assistant */}
      <AIAssistant />
    </div>
  );
}