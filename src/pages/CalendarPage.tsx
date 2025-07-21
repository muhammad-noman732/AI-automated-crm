import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Users, Video, Plus } from "lucide-react";

const upcomingMeetings = [
  {
    id: "1",
    title: "Demo Call - TechCorp Inc",
    time: "2:00 PM - 3:00 PM",
    type: "Demo",
    attendees: ["Sarah Johnson", "Mike Davis"],
    platform: "Zoom"
  },
  {
    id: "2",
    title: "Follow-up - Innovation Labs",
    time: "4:30 PM - 5:00 PM",
    type: "Follow-up",
    attendees: ["Michael Chen"],
    platform: "Phone"
  },
  {
    id: "3",
    title: "Proposal Review - Future Systems",
    time: "Tomorrow 10:00 AM - 11:00 AM",
    type: "Proposal",
    attendees: ["Emily Davis", "Tom Wilson"],
    platform: "Teams"
  }
];

export default function CalendarPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Calendar</h1>
          <p className="text-muted-foreground">Manage your sales meetings and follow-ups</p>
        </div>
        <Button variant="gradient" className="gap-2">
          <Plus className="h-4 w-4" />
          Schedule Meeting
        </Button>
      </div>

      {/* Today's Schedule */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Today's Schedule
          </CardTitle>
          <CardDescription>Your upcoming meetings and calls</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {upcomingMeetings.map((meeting) => (
            <div key={meeting.id} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-all">
              <div className="flex-1">
                <h4 className="font-medium">{meeting.title}</h4>
                <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {meeting.time}
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {meeting.attendees.join(", ")}
                  </div>
                  <div className="flex items-center gap-1">
                    <Video className="h-3 w-3" />
                    {meeting.platform}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{meeting.type}</Badge>
                <Button size="sm" variant="outline">Join</Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
      
      <div className="text-center py-8 text-muted-foreground">
        <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>Full calendar integration coming soon!</p>
        <p className="text-sm">Connect with Google Calendar, Outlook, and Salesforce Calendar</p>
      </div>
    </div>
  );
}