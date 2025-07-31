import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, Clock, Users, Video, Plus } from "lucide-react";
import { useCalendarEvents } from "@/hooks/useSupabaseQuery";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateCalendarEvents, useContacts } from "@/hooks/useSupabaseQuery";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useUpdateCalendarEvent } from '@/hooks/useSupabaseQuery';
import GoogleMeetModern from '@/components/GoogleMeetModern';

function formatTimeRange(start: string, end: string) {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const options: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit' };
  return `${startDate.toLocaleTimeString([], options)} - ${endDate.toLocaleTimeString([], options)}`;
}


function getUTCDateOnly(dateStr: string) {
  const date = new Date(dateStr);
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function isToday(dateStr: string) {
  const today = new Date();
  const eventDate = new Date(dateStr);
  
  return (
    eventDate.getUTCFullYear() === today.getUTCFullYear() &&
    eventDate.getUTCMonth() === today.getUTCMonth() &&
    eventDate.getUTCDate() === today.getUTCDate()
  );
}

function isUpcoming(dateStr: string) {
  const today = new Date();
  const eventDate = new Date(dateStr);
  
  // Compare UTC dates only (ignoring time)
  const todayUTC = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const eventUTC = Date.UTC(eventDate.getUTCFullYear(), eventDate.getUTCMonth(), eventDate.getUTCDate());
  
  return eventUTC > todayUTC;
}


export default function CalendarPage() {
  const { data: events = [], isLoading } = useCalendarEvents();
  console.log('data in events ' , events);
  
  const { data: contacts = [] } = useContacts();
  const createCalendarEvent = useCreateCalendarEvents();
  const updateCalendarEvent = useUpdateCalendarEvent();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    start_time: "",
    end_time: "",
    contact_id: "",
    meeting_type: "teams",
    location: "",
    description: ""
  });
  const [formError, setFormError] = useState("");
  const [meetLink, setMeetLink] = useState("");
  const [meetLinkWarning, setMeetLinkWarning] = useState("");

  // Filter today's and upcoming events
  const todayEvents = events.filter((event: any) => isToday(event.start_time));
  const upcomingEvents = events.filter((event: any) => isUpcoming(event.start_time));
  console.log(`todayevents${todayEvents}`);
  console.log(`upcomingEvents${upcomingEvents}`);

  console.log('All events:', events);
console.log('Today events:', todayEvents);
console.log('Upcoming events:', upcomingEvents);

events.forEach(e => {
  const d = new Date(e.start_time);
  const now = new Date();
  console.log(
    'Event:', e.title,
    '| Raw:', e.start_time,
    '| Date:', d,
    '| Local:', d.getFullYear(), d.getMonth(), d.getDate(),
    '| Now Local:', now.getFullYear(), now.getMonth(), now.getDate(),
    '| isToday:', isToday(e.start_time),
    '| isUpcoming:', isUpcoming(e.start_time)
  );
});
console.log(new Date("2025-07-22T15:49:00+00:00")); // Should be UTC
console.log(new Date("2025-07-22T15:49:00Z")); // Also UTC
console.log(new Date("2025-07-22T15:49:00")); // Local time
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Calendar</h1>
          <p className="text-muted-foreground">Manage your sales meetings and follow-ups</p>
        </div>
        <>
          <Button variant="gradient" className="gap-2" onClick={() => setIsDialogOpen(true)}>
            <Plus className="h-4 w-4" />
            Schedule Meeting
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Schedule Meeting</DialogTitle>
              </DialogHeader>
              <form className="space-y-4" onSubmit={async (e) => {
                e.preventDefault();
                setFormError("");
                if (!form.title || !form.contact_id || !form.start_time || form.end_time <= form.start_time) {
                  setFormError("Please complete all fields and ensure End is after Start.");
                  return;
                }
                let eventToCreate = { ...form };
                if (form.meeting_type === "google_meet" && meetLink) {
                  eventToCreate.location = meetLink;
                }
                console.log("Creating event:", eventToCreate);
                const response = await createCalendarEvent.mutateAsync(eventToCreate);
                console.log("Event creation response:", response);
                toast({ title: "Meeting scheduled!", description: `Your meeting '${form.title}' has been added.` });
                setIsDialogOpen(false);
                setForm({ title: "", start_time: "", end_time: "", contact_id: "", meeting_type: "teams", location: "", description: "" });
                setMeetLink("");
              }}>
                <div>
                  <label className="block text-xs mb-1">Title</label>
                  <Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs mb-1">Start Time</label>
                    <Input type="datetime-local" value={form.start_time} onChange={e => setForm({ ...form, start_time: e.target.value })} required />
                  </div>
                  <div>
                    <label className="block text-xs mb-1">End Time</label>
                    <Input type="datetime-local" value={form.end_time} onChange={e => setForm({ ...form, end_time: e.target.value })} required />
                  </div>
                </div>
                <div>
                  <label className="block text-xs mb-1">Contact</label>
                  <Select value={form.contact_id} onValueChange={val => setForm({ ...form, contact_id: val })}>
                    <SelectTrigger><SelectValue placeholder="Select contact" /></SelectTrigger>
                    <SelectContent>
                      {contacts.map((c: any) => (
                        <SelectItem key={c.id} value={c.id}>{c.first_name} {c.last_name} ({c.company})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-xs mb-1">Meeting Type</label>
                  <Select value={form.meeting_type} onValueChange={val => setForm({ ...form, meeting_type: val })}>
                    <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="teams">Teams</SelectItem>
                      <SelectItem value="phone">Phone</SelectItem>
                      <SelectItem value="in_person">In Person</SelectItem>
                      <SelectItem value="google_meet">Google Meet</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {form.meeting_type === "google_meet" && false}
                <Button type="submit" disabled={createCalendarEvent.isPending} className="w-full mt-2">
                  {createCalendarEvent.isPending ? "Scheduling..." : "Schedule"}
                </Button>
                {createCalendarEvent.isError && (
                  <div className="text-red-500 text-xs mt-2">Error scheduling meeting. Please try again.</div>
                )}
                {formError && <div className="text-red-500 text-xs mt-2">{formError}</div>}
              </form>
            </DialogContent>
          </Dialog>
        </>
      </div>
      {/* Today's Schedule */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            Today's Schedule
          </CardTitle>
          <CardDescription>Your upcoming meetings and calls</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading events...</div>
          ) : todayEvents.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No meetings scheduled for today.</div>
          ) : (
            todayEvents.map((event: any) => (
              <div key={event.id} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-all">
                <div className="flex-1">
                  <h4 className="font-medium">{event.title}</h4>
                  <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatTimeRange(event.start_time, event.end_time)}
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {event.contacts ? `${event.contacts.first_name} ${event.contacts.last_name}` : 'N/A'}
                    </div>
                    <div className="flex items-center gap-1">
                      <Video className="h-3 w-3" />
                      {event.meeting_type || event.platform || 'Meeting'}
                    </div>
                    {event.meeting_type === "google_meet" && !event.location && (
                      <GoogleMeetModern
                        eventId={event.id}
                        onMeetCreated={async (link, eventId) => {
                          await updateCalendarEvent.mutateAsync({ id: eventId, location: link });
                        }}
                        disabled={updateCalendarEvent.isPending}
                      />
                    )}
                    {event.meeting_type === "google_meet" && event.location && (
                      <a
                        href={event.location}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-2 px-3 py-1 rounded bg-blue-100 text-blue-700 font-medium hover:underline"
                      >
                        Join with Google Meet
                      </a>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{event.description || 'Meeting'}</Badge>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
      {/* Upcoming Events */}
      {upcomingEvents.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5" />
              Upcoming Events
            </CardTitle>
            <CardDescription>Meetings and calls scheduled for the future</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {upcomingEvents.map((event: any) => (
              <div key={event.id} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-all">
                <div className="flex-1">
                  <h4 className="font-medium">{event.title}</h4>
                  <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatTimeRange(event.start_time, event.end_time)}
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {event.contacts ? `${event.contacts.first_name} ${event.contacts.last_name}` : 'N/A'}
                    </div>
                    <div className="flex items-center gap-1">
                      <Video className="h-3 w-3" />
                      {event.meeting_type || event.platform || 'Meeting'}
                    </div>
                    {event.meeting_type === "google_meet" && !event.location && (
                      <GoogleMeetModern
                        eventId={event.id}
                        onMeetCreated={async (link, eventId) => {
                          await updateCalendarEvent.mutateAsync({ id: eventId, location: link });
                        }}
                        disabled={updateCalendarEvent.isPending}
                      />
                    )}
                    {event.meeting_type === "google_meet" && event.location && (
                      <a
                        href={event.location}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-2 px-3 py-1 rounded bg-blue-100 text-blue-700 font-medium hover:underline"
                      >
                        Join with Google Meet
                      </a>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{event.description || 'Meeting'}</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
      {(!isLoading && todayEvents.length === 0 && upcomingEvents.length === 0) && (
        <div className="text-center py-8 text-muted-foreground">
          <CalendarIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No meetings or events scheduled.</p>
        </div>
      )}
    </div>
  );
}