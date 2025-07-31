import { Badge } from "@/components/ui/badge";
import React from "react";

interface DealCardProps {
  deal: any;
  provided?: any;
  snapshot?: any;
}

function getDueStatus(dateStr?: string) {
  if (!dateStr) return null;
  const today = new Date();
  const date = new Date(dateStr);
  const diff = Math.ceil((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diff < 0) return { status: 'overdue', days: diff };
  if (diff <= 3) return { status: 'soon', days: diff };
  return null;
}

const DealCard: React.FC<DealCardProps> = ({ deal, provided, snapshot }) => {
  const nextActionDue = getDueStatus(deal.next_action_date);
  const closeDue = getDueStatus(deal.close_date);
  const due = nextActionDue || closeDue;
  let dueLabel = '';
  if (due) {
    if (due.status === 'overdue') dueLabel = 'Overdue';
    else if (due.status === 'soon') dueLabel = `Due in ${due.days}d`;
  }

  // Debug logs for developer tools
  console.log('Deal:', deal.title, 'Next Action Due:', nextActionDue, 'Close Due:', closeDue, 'Final Due:', due);

  return (
    <div
      ref={provided?.innerRef}
      {...provided?.draggableProps}
      {...provided?.dragHandleProps}
      className={`bg-background rounded-lg p-3 shadow border ${snapshot?.isDragging ? 'ring-2 ring-primary' : ''}`}
    >
      <div className="flex items-center justify-between">
        <div className="font-semibold">{deal.title}</div>
        {due && (
          <Badge variant={due.status === 'overdue' ? 'destructive' : 'warning'} className="ml-2 text-xs">
            {dueLabel}
          </Badge>
        )}
      </div>
      <div className="text-xs text-muted-foreground mb-1">${deal.amount?.toLocaleString()}</div>
      <div className="flex items-center gap-2 mb-1">
        <Badge variant={deal.priority === "high" ? "destructive" : deal.priority === "medium" ? "secondary" : "outline"}>{deal.priority}</Badge>
        <span className="text-xs">AI Score: {deal.ai_score}</span>
      </div>
      <div className="text-xs">Next: {deal.next_action || "-"}</div>
      {due && (
        <div className="text-xs text-muted-foreground mt-1">
          {nextActionDue ? `Next action due: ${deal.next_action_date}` : closeDue ? `Close date: ${deal.close_date}` : ''}
        </div>
      )}
    </div>
  );
};

export default DealCard; 