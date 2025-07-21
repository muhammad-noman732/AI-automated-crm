import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Search, 
  Filter, 
  Plus, 
  Phone, 
  Mail, 
  Calendar, 
  Star,
  TrendingUp,
  MapPin,
  Building,
  User,
  Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Lead {
  id: string;
  name: string;
  email: string;
  company: string;
  position: string;
  location: string;
  score: number;
  status: "hot" | "warm" | "cold";
  source: string;
  value: string;
  lastContact: string;
  nextAction: string;
  tags: string[];
  aiInsights: string;
}

const leads: Lead[] = [
  {
    id: "1",
    name: "Sarah Johnson",
    email: "sarah.johnson@techcorp.com",
    company: "TechCorp Inc",
    position: "VP of Engineering",
    location: "San Francisco, CA",
    score: 95,
    status: "hot",
    source: "LinkedIn",
    value: "$45,000",
    lastContact: "2 hours ago",
    nextAction: "Schedule demo call",
    tags: ["Enterprise", "Decision Maker", "High Value"],
    aiInsights: "300% increase in engagement. Strong buying signals detected. Recommended immediate follow-up."
  },
  {
    id: "2",
    name: "Michael Chen",
    email: "mchen@innovationlabs.io",
    company: "Innovation Labs",
    position: "CTO",
    location: "Austin, TX",
    score: 78,
    status: "warm",
    source: "Email Campaign",
    value: "$32,000",
    lastContact: "1 day ago",
    nextAction: "Send case study",
    tags: ["Tech Leader", "Startup"],
    aiInsights: "Downloaded pricing document. Shows interest in premium features. Good conversion potential."
  },
  {
    id: "3",
    name: "Emily Davis",
    email: "emily@futuresystems.com",
    company: "Future Systems",
    position: "Operations Director",
    location: "New York, NY",
    score: 85,
    status: "hot",
    source: "Webinar",
    value: "$58,000",
    lastContact: "4 hours ago",
    nextAction: "Proposal review",
    tags: ["Large Enterprise", "Procurement"],
    aiInsights: "Attended 3 webinars this month. Budget approved. Ready for proposal discussion."
  },
  {
    id: "4",
    name: "David Wilson",
    email: "dwilson@smartsolutions.net",
    company: "Smart Solutions",
    position: "IT Manager",
    location: "Chicago, IL",
    score: 62,
    status: "cold",
    source: "Website",
    value: "$21,000",
    lastContact: "3 days ago",
    nextAction: "Re-engagement email",
    tags: ["Mid-Market", "Technical"],
    aiInsights: "Low engagement recently. Suggest value-focused content to re-engage."
  },
  {
    id: "5",
    name: "Lisa Rodriguez",
    email: "lrodriguez@digitalfirst.com",
    company: "Digital First Co",
    position: "Product Manager",
    location: "Seattle, WA",
    score: 71,
    status: "warm",
    source: "Referral",
    value: "$39,000",
    lastContact: "6 hours ago",
    nextAction: "Product demo",
    tags: ["Product Expert", "Referral"],
    aiInsights: "Referred by existing customer. High trust level. Focus on product benefits."
  }
];

const getStatusColor = (status: Lead["status"]) => {
  switch (status) {
    case "hot": return "bg-lead-hot/10 text-lead-hot border-lead-hot/20";
    case "warm": return "bg-lead-warm/10 text-lead-warm border-lead-warm/20";
    case "cold": return "bg-lead-cold/10 text-lead-cold border-lead-cold/20";
  }
};

const LeadCard = ({ lead }: { lead: Lead }) => (
  <Card className="hover:shadow-lg transition-all duration-300 border-l-4 border-l-primary/20">
    <CardHeader className="pb-3">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
            <User className="h-6 w-6 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg">{lead.name}</CardTitle>
            <CardDescription className="flex items-center gap-2">
              <Building className="h-3 w-3" />
              {lead.position} at {lead.company}
            </CardDescription>
          </div>
        </div>
        <Badge className={cn("border", getStatusColor(lead.status))}>
          {lead.status.toUpperCase()}
        </Badge>
      </div>
    </CardHeader>
    
    <CardContent className="space-y-4">
      {/* Score and Value */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Star className="h-4 w-4 text-warning" />
          <span className="text-sm font-medium">AI Score: {lead.score}/100</span>
          <Progress value={lead.score} className="w-20 h-2" />
        </div>
        <div className="text-right">
          <div className="text-lg font-bold text-success">{lead.value}</div>
          <div className="text-xs text-muted-foreground">Potential Value</div>
        </div>
      </div>

      {/* Contact Info */}
      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Mail className="h-3 w-3" />
          {lead.email}
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <MapPin className="h-3 w-3" />
          {lead.location}
        </div>
      </div>

      {/* AI Insights */}
      <div className="p-3 bg-ai-secondary rounded-lg border border-ai-primary/20">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="h-3 w-3 text-ai-primary" />
          <span className="text-xs font-medium text-ai-primary">AI Insights</span>
        </div>
        <p className="text-xs text-muted-foreground">{lead.aiInsights}</p>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1">
        {lead.tags.map((tag, index) => (
          <Badge key={index} variant="secondary" className="text-xs">
            {tag}
          </Badge>
        ))}
      </div>

      {/* Next Action */}
      <div className="flex items-center justify-between pt-2 border-t">
        <div>
          <div className="text-xs text-muted-foreground">Next Action</div>
          <div className="text-sm font-medium">{lead.nextAction}</div>
        </div>
        <div className="text-xs text-muted-foreground">
          Last contact: {lead.lastContact}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-2">
        <Button size="sm" variant="default" className="flex-1 gap-1">
          <Phone className="h-3 w-3" />
          Call
        </Button>
        <Button size="sm" variant="outline" className="flex-1 gap-1">
          <Mail className="h-3 w-3" />
          Email
        </Button>
        <Button size="sm" variant="ai" className="flex-1 gap-1">
          <Calendar className="h-3 w-3" />
          Schedule
        </Button>
      </div>
    </CardContent>
  </Card>
);

export const Leads = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lead.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lead.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesTab = activeTab === "all" || lead.status === activeTab;
    
    return matchesSearch && matchesTab;
  });

  const hotLeads = leads.filter(lead => lead.status === "hot").length;
  const warmLeads = leads.filter(lead => lead.status === "warm").length;
  const coldLeads = leads.filter(lead => lead.status === "cold").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Leads Management</h1>
          <p className="text-muted-foreground">AI-powered lead scoring and insights</p>
        </div>
        <Button variant="gradient" className="gap-2">
          <Plus className="h-4 w-4" />
          Add Lead
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search leads..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button variant="outline" className="gap-2">
          <Filter className="h-4 w-4" />
          Filters
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Leads</p>
                <p className="text-2xl font-bold">{leads.length}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Hot Leads</p>
                <p className="text-2xl font-bold text-lead-hot">{hotLeads}</p>
              </div>
              <div className="w-8 h-8 bg-lead-hot/10 rounded-full flex items-center justify-center">
                <div className="w-4 h-4 bg-lead-hot rounded-full"></div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Warm Leads</p>
                <p className="text-2xl font-bold text-lead-warm">{warmLeads}</p>
              </div>
              <div className="w-8 h-8 bg-lead-warm/10 rounded-full flex items-center justify-center">
                <div className="w-4 h-4 bg-lead-warm rounded-full"></div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Cold Leads</p>
                <p className="text-2xl font-bold text-lead-cold">{coldLeads}</p>
              </div>
              <div className="w-8 h-8 bg-lead-cold/10 rounded-full flex items-center justify-center">
                <div className="w-4 h-4 bg-lead-cold rounded-full"></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All Leads ({leads.length})</TabsTrigger>
          <TabsTrigger value="hot">Hot ({hotLeads})</TabsTrigger>
          <TabsTrigger value="warm">Warm ({warmLeads})</TabsTrigger>
          <TabsTrigger value="cold">Cold ({coldLeads})</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredLeads.map((lead) => (
              <LeadCard key={lead.id} lead={lead} />
            ))}
          </div>
          
          {filteredLeads.length === 0 && (
            <div className="text-center py-12">
              <div className="text-muted-foreground mb-2">No leads found</div>
              <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};