import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Flame, Zap, Snowflake, Target } from "lucide-react";

interface LeadScoreResult {
  id: string;
  score: number | null;
  level: string | null;
  reasoning: string | null;
}

interface LeadScoringModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  scoreResults: LeadScoreResult[];
  scoreSummary: any;
}

export const LeadScoringModal = ({ open, onOpenChange, scoreResults, scoreSummary }: LeadScoringModalProps) => {
  const getLevelIcon = (level: string | null) => {
    switch (level?.toLowerCase()) {
      case 'hot': return <Flame className="h-4 w-4 text-red-500" />;
      case 'warm': return <Zap className="h-4 w-4 text-yellow-500" />;
      case 'cold': return <Snowflake className="h-4 w-4 text-blue-500" />;
      default: return <Target className="h-4 w-4 text-gray-500" />;
    }
  };

  const getLevelBadge = (level: string | null) => {
    switch (level?.toLowerCase()) {
      case 'hot': return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Hot</Badge>;
      case 'warm': return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Warm</Badge>;
      case 'cold': return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Cold</Badge>;
      default: return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getScoreColor = (score: number | null) => {
    if (!score) return "text-gray-500";
    if (score >= 80) return "text-red-600 font-bold";
    if (score >= 50) return "text-yellow-600 font-semibold";
    return "text-blue-600";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-blue-600" />
            AI Lead Scoring - Detailed Results
          </DialogTitle>
        </DialogHeader>
        
        {scoreSummary && (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg border">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-blue-900">📊 Lead Scoring Summary</h3>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{scoreSummary.total}</div>
                  <div className="text-xs text-muted-foreground">Total Leads</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{scoreSummary.avgScore.toFixed(1)}</div>
                  <div className="text-xs text-muted-foreground">Avg Score</div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="text-center p-2 bg-red-50 rounded">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Flame className="h-4 w-4 text-red-500" />
                    <span className="text-lg font-bold text-red-600">{scoreSummary.hot}</span>
                  </div>
                  <div className="text-xs text-red-600">Hot</div>
                </div>
                <div className="text-center p-2 bg-yellow-50 rounded">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Zap className="h-4 w-4 text-yellow-500" />
                    <span className="text-lg font-bold text-yellow-600">{scoreSummary.warm}</span>
                  </div>
                  <div className="text-xs text-yellow-600">Warm</div>
                </div>
                <div className="text-center p-2 bg-blue-50 rounded">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Snowflake className="h-4 w-4 text-blue-500" />
                    <span className="text-lg font-bold text-blue-600">{scoreSummary.cold}</span>
                  </div>
                  <div className="text-xs text-blue-600">Cold</div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-medium">Detailed Results</h4>
              <div className="max-h-96 overflow-y-auto border rounded-md">
                <table className="min-w-full text-xs">
                  <thead className="bg-muted/50 sticky top-0">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">#</th>
                      <th className="px-3 py-2 text-left font-medium">Lead ID</th>
                      <th className="px-3 py-2 text-center font-medium">Score</th>
                      <th className="px-3 py-2 text-center font-medium">Level</th>
                      <th className="px-3 py-2 text-left font-medium">Reasoning</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {scoreResults.map((lead, idx) => (
                      <tr key={lead.id} className="hover:bg-muted/30">
                        <td className="px-3 py-2 text-center text-muted-foreground">{idx + 1}</td>
                        <td className="px-3 py-2 font-mono text-xs">{lead.id.slice(0, 8)}...</td>
                        <td className="px-3 py-2 text-center">
                          <span className={getScoreColor(lead.score)}>
                            {lead.score ?? '-'}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-center">
                          <div className="flex items-center justify-center gap-1">
                            {getLevelIcon(lead.level)}
                            {getLevelBadge(lead.level)}
                          </div>
                        </td>
                        <td className="px-3 py-2 text-xs text-muted-foreground max-w-xs truncate">
                          {lead.reasoning ?? '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}; 