import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Mail, Phone, Clock, User } from "lucide-react";

const messages = [
  {
    id: "1",
    from: "Sarah Johnson",
    company: "TechCorp Inc",
    subject: "Re: Enterprise License Discussion",
    preview: "Thanks for the demo yesterday. We're ready to move forward with...",
    time: "2 hours ago",
    type: "email",
    unread: true
  },
  {
    id: "2",
    from: "Michael Chen",
    company: "Innovation Labs",
    subject: "Follow-up on Premium Plan",
    preview: "Hi John, I wanted to follow up on our conversation about...",
    time: "1 day ago",
    type: "email",
    unread: true
  },
  {
    id: "3",
    from: "Emily Davis",
    company: "Future Systems",
    subject: "Proposal Questions",
    preview: "I've reviewed the proposal and have a few questions about...",
    time: "2 days ago",
    type: "email",
    unread: false
  }
];

export default function MessagesPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Messages</h1>
          <p className="text-muted-foreground">Centralized communication hub</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">Compose</Button>
          <Button variant="ai">AI Draft</Button>
        </div>
      </div>

      {/* Message Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Unread</p>
                <p className="text-2xl font-bold text-destructive">3</p>
              </div>
              <Mail className="h-8 w-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Response Rate</p>
                <p className="text-2xl font-bold text-success">87%</p>
              </div>
              <MessageSquare className="h-8 w-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Response Time</p>
                <p className="text-2xl font-bold">2.4h</p>
              </div>
              <Clock className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Messages List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Messages</CardTitle>
          <CardDescription>Email and communication history</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {messages.map((message) => (
            <div key={message.id} className={`flex items-start gap-4 p-4 border rounded-lg hover:shadow-md transition-all ${message.unread ? 'bg-primary/5 border-primary/20' : ''}`}>
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                <User className="h-5 w-5 text-primary" />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-medium text-sm">{message.from}</h4>
                  <div className="flex items-center gap-2">
                    {message.unread && <Badge variant="destructive" className="text-xs">New</Badge>}
                    <span className="text-xs text-muted-foreground">{message.time}</span>
                  </div>
                </div>
                
                <p className="text-xs text-muted-foreground mb-1">{message.company}</p>
                <h5 className="text-sm font-medium mb-1">{message.subject}</h5>
                <p className="text-sm text-muted-foreground truncate">{message.preview}</p>
              </div>
              
              <div className="flex gap-2">
                <Button size="sm" variant="outline">Reply</Button>
                <Button size="sm" variant="ai">AI Reply</Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
      
      <div className="text-center py-8 text-muted-foreground">
        <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>Full email integration coming soon!</p>
        <p className="text-sm">Connect with Gmail, Outlook, and Salesforce Email</p>
      </div>
    </div>
  );
}