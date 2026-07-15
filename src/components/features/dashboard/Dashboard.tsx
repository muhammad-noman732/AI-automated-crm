import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, Users, Target, MessageSquare, Calendar, Phone, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLeads, useDeals, useMessages, useCalendarEvents } from "@/hooks/useSupabaseQuery";

interface MetricCardProps {
  title: string;
  value: string;
  change: string;
  trend: "up" | "down";
  icon: React.ReactNode;
}

const MetricCard = ({ title, value, change, trend, icon }: MetricCardProps) => (
  <Card className="hover:shadow-lg transition-all duration-300">
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      <div className="text-primary">{icon}</div>
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
      <div className={cn("text-xs flex items-center gap-1", 
        trend === "up" ? "text-success" : "text-destructive"
      )}>
        {trend === "up" ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
        <span>{change}</span>
      </div>
    </CardContent>
  </Card>
);

interface Lead {
  id: string;
  name: string;
  company: string;
  score: number;
  status: "hot" | "warm" | "cold";
  lastContact: string;
  value: string;
}

const getStatusColor = (status: Lead["status"]) => {
  switch (status) {
    case "hot": return "lead-hot";
    case "warm": return "lead-warm";
    case "cold": return "lead-cold";
  }
};

export const Dashboard = () => {
  const { data: leads = [] } = useLeads();
  const { data: deals = [] } = useDeals();
  const { data: messages = [] } = useMessages();
  const { data: calendarEvents = [] } = useCalendarEvents();

  // Calculate stats from real data
  const stats = {
    totalLeads: leads.length,
    activeDeals: deals.filter(deal => ['prospecting', 'qualification', 'proposal', 'negotiation'].includes(deal.stage)).length,
    revenue: deals.filter(deal => deal.stage === 'closed_won').reduce((sum, deal) => sum + (deal.amount || 0), 0),
    meetings: calendarEvents.filter(event => new Date(event.start_time) >= new Date()).length
  };

  // Transform real data for lead display
  const transformedLeads: Lead[] = leads.slice(0, 4).map(lead => ({
    id: lead.id,
    name: lead.contacts ? `${lead.contacts.first_name} ${lead.contacts.last_name}` : 'Unknown',
    company: lead.company || lead.contacts?.company || 'N/A',
    score: lead.ai_score || 0,
    status: lead.status === 'qualified' ? 'hot' : lead.status === 'contacted' ? 'warm' : 'cold',
    lastContact: new Date(lead.created_at).toLocaleDateString(),
    value: `$${(lead.value || 0).toLocaleString()}`
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here's your AI-powered insights.</p>
        </div>
        <Button variant="gradient" className="gap-2">
          <MessageSquare className="h-4 w-4" />
          AI Assistant
        </Button>
      </div>

      {/* Metrics Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Leads"
          value={stats.totalLeads.toString()}
          change="+12% from last month"
          trend="up"
          icon={<Users className="h-4 w-4" />}
        />
        <MetricCard
          title="Active Deals"
          value={stats.activeDeals.toString()}
          change="+3.2% from last month"
          trend="up"
          icon={<Target className="h-4 w-4" />}
        />
        <MetricCard
          title="Revenue"
          value={`$${stats.revenue.toLocaleString()}`}
          change="+8.1% from last month"
          trend="up"
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <MetricCard
          title="Meetings"
          value={stats.meetings.toString()}
          change="-15min from last month"
          trend="up"
          icon={<MessageSquare className="h-4 w-4" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* AI Insights */}
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="w-2 h-2 bg-ai-primary rounded-full animate-pulse"></div>
              AI Insights
            </CardTitle>
            <CardDescription>Smart recommendations based on your data</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-ai-secondary rounded-lg border border-ai-primary/20">
              <h4 className="font-medium text-sm mb-2">🎯 High Priority Action</h4>
              <p className="text-sm text-muted-foreground">
                Sarah Johnson (TechCorp Inc) has shown 300% increased engagement. 
                <strong> Recommended: Schedule call within 24 hours</strong>
              </p>
              <Button size="sm" variant="ai" className="mt-2">Schedule Call</Button>
            </div>
            
            <div className="p-4 bg-success/10 rounded-lg border border-success/20">
              <h4 className="font-medium text-sm mb-2">📈 Lead Quality Trend</h4>
              <p className="text-sm text-muted-foreground">
                Your lead quality score increased by 15% this week. Top performing sources: LinkedIn, Email campaigns.
              </p>
            </div>

            <div className="p-4 bg-warning/10 rounded-lg border border-warning/20">
              <h4 className="font-medium text-sm mb-2">⚠️ At-Risk Deals</h4>
              <p className="text-sm text-muted-foreground">
                3 deals worth $180K haven't been contacted in 5+ days. AI suggests immediate follow-up.
              </p>
              <Button size="sm" variant="outline" className="mt-2">View Details</Button>
            </div>
          </CardContent>
        </Card>

        {/* Top Leads */}
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Top Leads - AI Scored</CardTitle>
            <CardDescription>Prioritized by Einstein AI lead scoring</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {transformedLeads.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No leads yet. Create your first lead to get started!
                </div>
              ) : (
                transformedLeads.map((lead) => (
                  <div key={lead.id} className="flex items-center justify-between p-3 border rounded-lg hover:shadow-md transition-all">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-sm">{lead.name}</h4>
                        <Badge 
                          variant="secondary" 
                          className={cn("text-xs", `bg-${getStatusColor(lead.status)}/10 text-${getStatusColor(lead.status)}`)}
                        >
                          {lead.status.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{lead.company}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="text-xs text-muted-foreground">Score: {lead.score}/100</div>
                        <Progress value={lead.score} className="w-16 h-1" />
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">{lead.value}</div>
                      <div className="text-xs text-muted-foreground">{lead.lastContact}</div>
                      <div className="flex gap-1 mt-1">
                        <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                          <Phone className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                          <Mail className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                          <Calendar className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};