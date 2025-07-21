import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { DollarSign, Calendar, User, TrendingUp, Plus } from "lucide-react";

const deals = [
  {
    id: "1",
    title: "TechCorp Enterprise License",
    company: "TechCorp Inc",
    value: "$125,000",
    stage: "Proposal",
    probability: 85,
    closeDate: "Dec 15, 2024",
    owner: "John Doe",
    lastActivity: "2 hours ago"
  },
  {
    id: "2",
    title: "Innovation Labs Premium Plan",
    company: "Innovation Labs",
    value: "$75,000",
    stage: "Negotiation",
    probability: 70,
    closeDate: "Jan 10, 2025",
    owner: "Sarah Wilson",
    lastActivity: "1 day ago"
  },
  {
    id: "3",
    title: "Future Systems Integration",
    company: "Future Systems",
    value: "$200,000",
    stage: "Demo",
    probability: 60,
    closeDate: "Jan 30, 2025",
    owner: "Mike Johnson",
    lastActivity: "3 hours ago"
  }
];

const stages = ["Prospecting", "Demo", "Proposal", "Negotiation", "Closed Won"];

export default function DealsPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Deal Pipeline</h1>
          <p className="text-muted-foreground">Track and manage your sales opportunities</p>
        </div>
        <Button variant="gradient" className="gap-2">
          <Plus className="h-4 w-4" />
          New Deal
        </Button>
      </div>

      {/* Pipeline Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Pipeline</p>
                <p className="text-2xl font-bold">$2.4M</p>
              </div>
              <DollarSign className="h-8 w-8 text-success" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Deals</p>
                <p className="text-2xl font-bold">{deals.length}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Deal Size</p>
                <p className="text-2xl font-bold">$133K</p>
              </div>
              <DollarSign className="h-8 w-8 text-warning" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Close Rate</p>
                <p className="text-2xl font-bold">72%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-success" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Deals List */}
      <div className="grid gap-4">
        {deals.map((deal) => (
          <Card key={deal.id} className="hover:shadow-lg transition-all duration-300">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{deal.title}</CardTitle>
                  <CardDescription>{deal.company}</CardDescription>
                </div>
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  {deal.stage}
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Deal Value</span>
                    <span className="text-lg font-bold text-success">{deal.value}</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Probability</span>
                    <div className="flex items-center gap-2">
                      <Progress value={deal.probability} className="w-20 h-2" />
                      <span className="text-sm font-medium">{deal.probability}%</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>Close Date: {deal.closeDate}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <User className="h-4 w-4" />
                    <span>Owner: {deal.owner}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t">
                <span className="text-xs text-muted-foreground">
                  Last activity: {deal.lastActivity}
                </span>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">View Details</Button>
                  <Button size="sm" variant="ai">AI Insights</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}