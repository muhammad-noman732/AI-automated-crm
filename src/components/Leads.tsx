import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, Filter, Phone, Mail, Star, TrendingUp, User, Building, Calendar } from "lucide-react";
import { useLeads, useCreateLead, useCreateContact, useNotificationPreferences, useDeals } from "@/hooks/useSupabaseQuery";
import { useToast } from "@/hooks/use-toast";

export const Leads = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isAddLeadOpen, setIsAddLeadOpen] = useState(false);
  const [newLead, setNewLead] = useState({
    title: "",
    company: "",
    value: "",
    status: "new",
    source: "",
    notes: "",
    priority: "medium",
    next_action: "",
    first_name: "",
    last_name: "",
    email: "",
    phone: ""
  });

  const { data: leads = [], isLoading } = useLeads();
  const createLead = useCreateLead();
  const createContact = useCreateContact();
  const { toast } = useToast();
  const { data: notificationPrefs } = useNotificationPreferences();
  const { data: deals = [] } = useDeals();

  // Map deals by lead_id for quick lookup
  const dealsByLeadId = Object.fromEntries(
    (deals || []).map(deal => [deal.lead_id, deal])
  );

  const handleCreateLead = async () => {
    try {
      // First create the contact
      const contactData = {
        first_name: newLead.first_name,
        last_name: newLead.last_name,
        email: newLead.email,
        phone: newLead.phone,
        company: newLead.company,
        contact_type: 'lead'
      };
      
      const contact = await createContact.mutateAsync(contactData);
      
      // Then create the lead
      const leadData = {
        title: newLead.title,
        company: newLead.company,
        value: newLead.value ? parseFloat(newLead.value) : null,
        status: newLead.status,
        source: newLead.source,
        notes: newLead.notes,
        priority: newLead.priority,
        next_action: newLead.next_action,
        contact_id: contact.id
      };
      
      await createLead.mutateAsync(leadData);
      
      if (notificationPrefs?.new_lead) {
        toast({
          title: "Success",
          description: "Lead created successfully!",
        });
      }
      
      setIsAddLeadOpen(false);
      setNewLead({
        title: "",
        company: "",
        value: "",
        status: "new",
        source: "",
        notes: "",
        priority: "medium",
        next_action: "",
        first_name: "",
        last_name: "",
        email: "",
        phone: ""
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to create lead. Please try again.",
      });
    }
  };

  const filteredLeads = leads.filter(lead => {
    const contactName = lead.contacts ? `${lead.contacts.first_name} ${lead.contacts.last_name}` : '';
    const matchesSearch = contactName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (lead.company || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (lead.title || '').toLowerCase().includes(searchTerm.toLowerCase());
    // Use deal.stage if deal exists for this lead, otherwise use lead.status
    const deal = dealsByLeadId[lead.id];
    const leadStatus = deal ? deal.stage : lead.status;
    const matchesStatus = statusFilter === "all" || leadStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Leads</h1>
          <p className="text-muted-foreground">Manage and track your potential customers</p>
        </div>
        <Dialog open={isAddLeadOpen} onOpenChange={setIsAddLeadOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Lead
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Lead</DialogTitle>
              <DialogDescription>
                Create a new lead entry with contact information and details.
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Lead Title</Label>
                <Input 
                  id="title" 
                  placeholder="Software Implementation Project"
                  value={newLead.title}
                  onChange={(e) => setNewLead({ ...newLead, title: e.target.value })}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="first_name">First Name</Label>
                  <Input 
                    id="first_name" 
                    placeholder="John"
                    value={newLead.first_name}
                    onChange={(e) => setNewLead({ ...newLead, first_name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last_name">Last Name</Label>
                  <Input 
                    id="last_name" 
                    placeholder="Doe"
                    value={newLead.last_name}
                    onChange={(e) => setNewLead({ ...newLead, last_name: e.target.value })}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="company">Company</Label>
                <Input 
                  id="company" 
                  placeholder="Acme Corp"
                  value={newLead.company}
                  onChange={(e) => setNewLead({ ...newLead, company: e.target.value })}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="john@acme.com"
                    value={newLead.email}
                    onChange={(e) => setNewLead({ ...newLead, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input 
                    id="phone" 
                    placeholder="+1 (555) 123-4567"
                    value={newLead.phone}
                    onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="value">Potential Value</Label>
                  <Input 
                    id="value" 
                    type="number" 
                    placeholder="25000"
                    value={newLead.value}
                    onChange={(e) => setNewLead({ ...newLead, value: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="source">Source</Label>
                  <Select 
                    value={newLead.source} 
                    onValueChange={(value) => setNewLead({ ...newLead, source: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select source" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="website">Website</SelectItem>
                      <SelectItem value="social">Social Media</SelectItem>
                      <SelectItem value="referral">Referral</SelectItem>
                      <SelectItem value="cold-outreach">Cold Outreach</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea 
                  id="notes" 
                  placeholder="Additional information about this lead..."
                  value={newLead.notes}
                  onChange={(e) => setNewLead({ ...newLead, notes: e.target.value })}
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsAddLeadOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleCreateLead}
                disabled={createLead.isPending || createContact.isPending}
              >
                {createLead.isPending || createContact.isPending ? "Creating..." : "Create Lead"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search and Filter */}
      <div className="flex gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search leads..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="contacted">Contacted</SelectItem>
            <SelectItem value="qualified">Qualified</SelectItem>
            <SelectItem value="proposal">Proposal</SelectItem>
            <SelectItem value="negotiation">Negotiation</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Leads Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Leads</CardTitle>
          <CardDescription>
            A list of all your leads with AI scoring and insights.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Contact</TableHead>
                  <TableHead>Contact Info</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Value & Source</TableHead>
                  <TableHead>AI Score & Priority</TableHead>
                  <TableHead>Next Action</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      Loading leads...
                    </TableCell>
                  </TableRow>
                ) : filteredLeads.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      No leads found. Create your first lead to get started!
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLeads.map((lead) => (
                    <TableRow key={lead.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                            <User className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">
                              {lead.contacts ? `${lead.contacts.first_name} ${lead.contacts.last_name}` : 'Unknown'}
                            </p>
                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                              <Building className="h-3 w-3" />
                              {lead.company || lead.contacts?.company || 'N/A'}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <p className="text-sm flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {lead.contacts?.email || 'N/A'}
                          </p>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {(lead.contacts as any)?.phone || 'N/A'}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={
                          (dealsByLeadId[lead.id]?.stage === "qualified" || lead.status === "qualified") ? "default" :
                          (dealsByLeadId[lead.id]?.stage === "contacted" || lead.status === "contacted") ? "secondary" : "outline"
                        }>
                          {dealsByLeadId[lead.id]?.stage || lead.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-right">
                          <p className="font-medium">${(lead.value || 0).toLocaleString()}</p>
                          <p className="text-xs text-muted-foreground">{lead.source || 'N/A'}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 fill-ai-primary text-ai-primary" />
                            <span className="text-sm font-medium">{lead.ai_score || 0}</span>
                            {lead.ai_level && (
                              <Badge 
                                variant="outline" 
                                className={`text-xs ${
                                  lead.ai_level === 'Hot' ? 'bg-red-50 text-red-700 border-red-200' :
                                  lead.ai_level === 'Warm' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                  'bg-blue-50 text-blue-700 border-blue-200'
                                }`}
                              >
                                {lead.ai_level}
                              </Badge>
                            )}
                          </div>
                          {lead.ai_reasoning && (
                            <p className="text-xs text-muted-foreground truncate max-w-32" title={lead.ai_reasoning}>
                              {lead.ai_reasoning}
                            </p>
                          )}
                          <Badge variant={lead.priority === "high" ? "destructive" : lead.priority === "medium" ? "secondary" : "outline"} className="text-xs">
                            {lead.priority}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <p className="font-medium">{lead.next_action || 'No action set'}</p>
                          <p className="text-muted-foreground flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(lead.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm">
                            <Phone className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Mail className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};