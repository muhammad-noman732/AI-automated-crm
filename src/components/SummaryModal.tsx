import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, DollarSign, Calendar, Target, Users, Activity, AlertTriangle, CheckCircle } from "lucide-react";
import type { SummaryResult } from "@/hooks/useAIOperations";

interface SummaryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  summaryData: SummaryResult | null;
}

export const SummaryModal = ({ open, onOpenChange, summaryData }: SummaryModalProps) => {
  if (!summaryData) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Hot': return 'bg-red-50 text-red-700 border-red-200';
      case 'Warm': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'Cold': return 'bg-blue-50 text-blue-700 border-blue-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getStageColor = (stage: string) => {
    switch (stage) {
      case 'prospecting': return 'bg-blue-50 text-blue-700';
      case 'qualification': return 'bg-yellow-50 text-yellow-700';
      case 'proposal': return 'bg-orange-50 text-orange-700';
      case 'negotiation': return 'bg-purple-50 text-purple-700';
      case 'closed_won': return 'bg-green-50 text-green-700';
      case 'closed_lost': return 'bg-red-50 text-red-700';
      default: return 'bg-gray-50 text-gray-700';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-blue-600" />
            Comprehensive CRM Summary Report
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-8">
          {/* Leads Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Target className="h-4 w-4" />
              Lead Performance
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 border rounded-lg">
                <div className="text-2xl font-bold">{summaryData.leads.total}</div>
                <div className="text-sm text-muted-foreground">Total Leads</div>
              </div>
              <div className="p-4 border rounded-lg bg-red-50">
                <div className="text-2xl font-bold text-red-600">{summaryData.leads.hot}</div>
                <div className="text-sm text-muted-foreground">Hot Leads</div>
              </div>
              <div className="p-4 border rounded-lg bg-yellow-50">
                <div className="text-2xl font-bold text-yellow-600">{summaryData.leads.warm}</div>
                <div className="text-sm text-muted-foreground">Warm Leads</div>
              </div>
              <div className="p-4 border rounded-lg bg-blue-50">
                <div className="text-2xl font-bold text-blue-600">{summaryData.leads.cold}</div>
                <div className="text-sm text-muted-foreground">Cold Leads</div>
              </div>
            </div>
            
            {/* Lead Status Breakdown */}
            <div className="space-y-2">
              <h4 className="font-medium">Status Breakdown:</h4>
              <div className="flex flex-wrap gap-2">
                {Object.entries(summaryData.leads.statusBreakdown).map(([status, count]) => (
                  <Badge key={status} variant="outline">
                    {status}: {count}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Top Leads */}
            {summaryData.leads.topLeads.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium">Top Performing Leads:</h4>
                <div className="space-y-2">
                  {summaryData.leads.topLeads.map((lead, index) => (
                    <div key={lead.id} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-center">
                        <div>
                          <div className="font-medium">{lead.title}</div>
                          <div className="text-sm text-muted-foreground">{lead.company}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold">{lead.ai_score}/100</div>
                          <Badge className={getStatusColor(lead.ai_level)}>
                            {lead.ai_level}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Deals Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Deal Pipeline
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 border rounded-lg">
                <div className="text-2xl font-bold">{summaryData.deals.total}</div>
                <div className="text-sm text-muted-foreground">Total Deals</div>
              </div>
              <div className="p-4 border rounded-lg">
                <div className="text-2xl font-bold">${summaryData.deals.totalValue.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Pipeline Value</div>
              </div>
              <div className="p-4 border rounded-lg">
                <div className="text-2xl font-bold">${summaryData.deals.avgValue.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Avg Deal Size</div>
              </div>
              <div className="p-4 border rounded-lg">
                <div className="text-2xl font-bold">{summaryData.deals.avgProbability.toFixed(1)}%</div>
                <div className="text-sm text-muted-foreground">Avg Probability</div>
              </div>
            </div>

            {/* Deal Stages */}
            <div className="space-y-2">
              <h4 className="font-medium">Pipeline Stages:</h4>
              <div className="flex flex-wrap gap-2">
                {Object.entries(summaryData.deals.stages).map(([stage, count]) => (
                  <Badge key={stage} className={getStageColor(stage)}>
                    {stage}: {count}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Top Deals */}
            {summaryData.deals.topDeals.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium">Highest Value Deals:</h4>
                <div className="space-y-2">
                  {summaryData.deals.topDeals.map((deal, index) => (
                    <div key={deal.id} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-center">
                        <div>
                          <div className="font-medium">{deal.title}</div>
                          <div className="text-sm text-muted-foreground">{deal.stage}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold">${deal.amount?.toLocaleString()}</div>
                          <div className="text-sm">{deal.probability}% probability</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Closing Soon */}
            {summaryData.deals.closingSoon.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium">Deals Closing Soon (Next 30 Days):</h4>
                <div className="space-y-2">
                  {summaryData.deals.closingSoon.map((deal) => (
                    <div key={deal.id} className="p-3 border rounded-lg bg-orange-50">
                      <div className="flex justify-between items-center">
                        <div>
                          <div className="font-medium">{deal.title}</div>
                          <div className="text-sm text-muted-foreground">Closes: {deal.close_date}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold">${deal.amount?.toLocaleString()}</div>
                          <div className="text-sm">{deal.probability}% probability</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Activities Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Activity Overview
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 border rounded-lg">
                <div className="text-2xl font-bold">{summaryData.activities.recentEvents.length}</div>
                <div className="text-sm text-muted-foreground">Recent Events</div>
              </div>
              <div className="p-4 border rounded-lg">
                <div className="text-2xl font-bold">{summaryData.activities.upcomingEvents.length}</div>
                <div className="text-sm text-muted-foreground">Upcoming Events</div>
              </div>
              <div className="p-4 border rounded-lg">
                <div className="text-2xl font-bold">{summaryData.activities.pendingTasks.length}</div>
                <div className="text-sm text-muted-foreground">Pending Tasks</div>
              </div>
              <div className="p-4 border rounded-lg">
                <div className="text-2xl font-bold">{summaryData.activities.completedTasks.length}</div>
                <div className="text-sm text-muted-foreground">Completed Tasks</div>
              </div>
            </div>
          </div>

          {/* Contacts Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Users className="h-4 w-4" />
              Contact Overview
            </h3>
            <div className="p-4 border rounded-lg">
              <div className="text-2xl font-bold">{summaryData.contacts.total}</div>
              <div className="text-sm text-muted-foreground">Total Contacts</div>
            </div>
          </div>

          {/* AI Insights Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              AI Insights & Recommendations
            </h3>
            
            {/* Recommendations */}
            {summaryData.insights.recommendations.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  Recommendations:
                </h4>
                <div className="space-y-1">
                  {summaryData.insights.recommendations.map((rec, index) => (
                    <div key={index} className="p-2 bg-green-50 rounded-lg text-sm">
                      • {rec}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Focus Areas */}
            {summaryData.insights.focusAreas.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-600" />
                  Focus Areas:
                </h4>
                <div className="space-y-1">
                  {summaryData.insights.focusAreas.map((area, index) => (
                    <div key={index} className="p-2 bg-yellow-50 rounded-lg text-sm">
                      • {area}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Opportunities */}
            {summaryData.insights.opportunities.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                  Opportunities:
                </h4>
                <div className="space-y-1">
                  {summaryData.insights.opportunities.map((opp, index) => (
                    <div key={index} className="p-2 bg-blue-50 rounded-lg text-sm">
                      • {opp}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Risks */}
            {summaryData.insights.risks.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  Risks to Monitor:
                </h4>
                <div className="space-y-1">
                  {summaryData.insights.risks.map((risk, index) => (
                    <div key={index} className="p-2 bg-red-50 rounded-lg text-sm">
                      • {risk}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}; 