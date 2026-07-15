import { Button } from "@/components/ui/button";
import { Target, DollarSign, Calendar, FileText, Loader2 } from "lucide-react";

interface QuickAction {
  icon: any;
  label: string;
  query: string;
}

interface QuickActionsProps {
  actions: QuickAction[];
  onActionClick: (query: string) => void;
  isScoring: boolean;
  isScheduling: boolean;
  aiSettings?: {
    autoLeadScoring: boolean;
    autoDealScoring: boolean;
    smartCallScheduling: boolean;
    autoSummaryGeneration: boolean;
    aiChatAssistant: boolean;
  };
}

export const QuickActions = ({ actions, onActionClick, isScoring, isScheduling, aiSettings }: QuickActionsProps) => {
  // Helper function to check if a feature is disabled
  const isFeatureDisabled = (query: string): boolean => {
    if (!aiSettings) return false;
    
    switch (query) {
      case "AI_LEAD_SCORING": // Lead Scoring
        return !aiSettings.autoLeadScoring;
      case "AI_DEAL_SCORING": // Deal Scoring
        return !aiSettings.autoDealScoring;
      case "SCHEDULE_CALL": // Schedule Calls
        return !aiSettings.smartCallScheduling;
      case "PREPARE_SUMMARY": // Prepare Summary
        return !aiSettings.autoSummaryGeneration;
      default:
        return false;
    }
  };

  return (
    <div className="p-4 border-b bg-muted/30">
      <p className="text-sm text-muted-foreground mb-3">Quick Actions:</p>
      <div className="grid grid-cols-2 gap-2">
        {actions.map((action, index) => (
          <Button
            key={index}
            variant="outline"
            size="sm"
            className="justify-start gap-2 text-xs h-8"
            onClick={() => onActionClick(action.query)}
            disabled={
              (action.query === "AI_LEAD_SCORING" || action.query === "AI_DEAL_SCORING") && isScoring ||
              action.query === "SCHEDULE_CALL" && isScheduling ||
              isFeatureDisabled(action.query)
            }
          >
            <action.icon className="h-3 w-3" />
            {(action.query === "AI_LEAD_SCORING" || action.query === "AI_DEAL_SCORING") && isScoring ? (
              <>
                <Loader2 className="animate-spin h-3 w-3" />
                Scoring...
              </>
            ) : action.query === "SCHEDULE_CALL" && isScheduling ? (
              <>
                <Loader2 className="animate-spin h-3 w-3" />
                Scheduling...
              </>
            ) : (
              action.label
            )}
          </Button>
        ))}
      </div>
    </div>
  );
}; 