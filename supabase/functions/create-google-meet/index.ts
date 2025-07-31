import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { title, description, scheduledTime, accessToken } = await req.json();
    
    if (!accessToken) {
      throw new Error('Google access token is required');
    }

    // Create Google Calendar event with Google Meet
    const event = {
      summary: title,
      description: description,
      start: {
        dateTime: scheduledTime,
        timeZone: 'UTC',
      },
      end: {
        dateTime: new Date(new Date(scheduledTime).getTime() + 30 * 60000).toISOString(), // 30 minutes
        timeZone: 'UTC',
      },
      conferenceData: {
        createRequest: {
          requestId: Math.random().toString(36).substring(2, 15),
          conferenceSolutionKey: {
            type: "hangoutsMeet"
          }
        }
      }
    };

    const calendarRes = await fetch(
      'https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(event),
      }
    );

    if (!calendarRes.ok) {
      const error = await calendarRes.json();
      throw new Error(`Google Calendar API error: ${error.error?.message || 'Unknown error'}`);
    }

    const data = await calendarRes.json();
    const meetLink = data.hangoutLink || data.conferenceData?.entryPoints?.find(e => e.entryPointType === "video")?.uri;

    if (!meetLink) {
      throw new Error('Failed to create Google Meet link');
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        meetLink,
        eventId: data.id,
        calendarEvent: data
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
}) 