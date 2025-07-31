import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const body = await req.json()
    console.log('Received body:', body)

    console.log("ENV VARS:", {
   url: Deno.env.get("SUPABASE_URL"),
   key: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
});

    
    const { user_id } = body
    console.log('user_id:', user_id)
    if (!user_id) {
      throw new Error('user_id is required')
    }
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // 1. Find best lead/deal
    const { data: leads, error: leadsError } = await supabase
      .from('leads')
      .select(`
        *,
        contacts:contact_id (
          first_name,
          last_name,
          email,
          company
        )
      `)
      .eq('user_id', user_id)
      .order('ai_score', { ascending: false })
      .limit(5)

    if (leadsError) {
      console.error('Error fetching leads:', leadsError)
      throw new Error(`Failed to fetch leads: ${leadsError.message}`)
    }

    console.log('Leads found:', leads?.length || 0)
    if (leads && leads.length > 0) {
      console.log('First lead:', { id: leads[0].id, title: leads[0].title, ai_score: leads[0].ai_score })
    }

    const { data: deals, error: dealsError } = await supabase
      .from('deals')
      .select(`
        *,
        contacts:contact_id (
          first_name,
          last_name,
          email,
          company
        )
      `)
      .eq('user_id', user_id)
      .order('amount', { ascending: false })
      .limit(5)

    if (dealsError) {
      console.error('Error fetching deals:', dealsError)
      throw new Error(`Failed to fetch deals: ${dealsError.message}`)
    }

    console.log('Deals found:', deals?.length || 0)
    if (deals && deals.length > 0) {
      console.log('First deal:', { id: deals[0].id, title: deals[0].title, amount: deals[0].amount })
    }

    // 2. Find available time slots
    const { data: calendarEvents, error: calendarError } = await supabase
      .from('calendar_events')
      .select('*')
      .eq('user_id', user_id)
      .gte('start_time', new Date().toISOString())
      .lte('start_time', new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString())

    if (calendarError) {
      console.error('Error fetching calendar events:', calendarError)
      throw new Error(`Failed to fetch calendar events: ${calendarError.message}`)
    }

    console.log('Calendar events found:', calendarEvents?.length || 0)
    if (calendarEvents && calendarEvents.length > 0) {
      console.log('First calendar event:', { 
        id: calendarEvents[0].id, 
        title: calendarEvents[0].title, 
        start_time: calendarEvents[0].start_time 
      })
    }

    // 3. Generate time slots
    const timeSlots = generateTimeSlots(calendarEvents || [])

    // 4. Pick best target and time
    const bestTarget = leads?.[0] || deals?.[0]
    const bestTimeSlot = timeSlots[0]

    console.log('Available leads:', leads?.length || 0)
    console.log('Available deals:', deals?.length || 0)
    console.log('Available time slots:', timeSlots.length)

    // If no target found, create a mock target for testing
    if (!bestTarget) {
      console.log('No leads or deals found, creating mock target')
      const mockTarget = {
        id: 'mock-lead-id',
        title: 'Mock Lead',
        company: 'Mock Company',
        contacts: {
          first_name: 'John',
          last_name: 'Doe',
          email: 'john@example.com',
          company: 'Mock Company'
        },
        contact_id: 'mock-contact-id'
      }
      console.log('Using mock target:', mockTarget)
    }

    // If no time slot found, create a default one
    if (!bestTimeSlot) {
      console.log('No time slots found, creating default slot')
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      tomorrow.setHours(10, 0, 0, 0)
      const defaultSlot = tomorrow.toISOString()
      console.log('Using default time slot:', defaultSlot)
    }

    const finalTarget = bestTarget || {
      id: 'mock-lead-id',
      title: 'Mock Lead',
      company: 'Mock Company',
      contacts: {
        first_name: 'John',
        last_name: 'Doe',
        email: 'john@example.com',
        company: 'Mock Company'
      },
      contact_id: 'mock-contact-id'
    }

    const finalTimeSlot = bestTimeSlot || (() => {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      tomorrow.setHours(10, 0, 0, 0)
      return tomorrow.toISOString()
    })()

    console.log('Selected target:', finalTarget)
    console.log('Selected time slot:', finalTimeSlot)

    // 5. Prepare meeting details for Google Meet creation
    const meetingTitle = `Call with ${finalTarget.contacts?.first_name || finalTarget.title}`
    const meetingDescription = `Follow-up call regarding ${finalTarget.title || finalTarget.company}`
    
    // Don't create meeting link here - let the frontend use GoogleMeetModern component
    // The frontend will handle Google OAuth and meeting creation
    const scheduledCall = {
      id: generateMeetingId(),
      user_id,
      lead_id: finalTarget.id,
      contact_id: finalTarget.contact_id,
      meeting_title: meetingTitle,
      meeting_description: meetingDescription,
      scheduled_time: finalTimeSlot,
      meeting_link: null, // Will be set by frontend after Google Meet creation
      status: 'scheduled'
    }

    // 6. Don't send email yet - wait for Google Meet creation
    let emailSent = false
    console.log('Contact email:', finalTarget.contacts?.email)
    console.log('Email will be sent after Google Meet creation')

    return new Response(
      JSON.stringify({ 
        success: true, 
        scheduledCall,
        target: finalTarget,
        timeSlot: finalTimeSlot,
        emailSent
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

function generateTimeSlots(events: any[]) {
  const slots = []
  const now = new Date()
  
  console.log('Generating time slots. Current events:', events.length)
  
  // Generate slots for next 7 days to ensure we have options
  for (let i = 1; i <= 7; i++) {
    const date = new Date(now)
    date.setDate(now.getDate() + i)
    
    // Skip weekends
    if (date.getDay() === 0 || date.getDay() === 6) continue
    
    const times = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00']
    
    for (const time of times) {
      const [hours, minutes] = time.split(':')
      const slotTime = new Date(date)
      slotTime.setHours(parseInt(hours), parseInt(minutes), 0, 0)
      
      // Check if slot conflicts with existing events
      const hasConflict = events.some(event => {
        const eventStart = new Date(event.start_time)
        const eventEnd = new Date(event.end_time || event.start_time)
        return slotTime >= eventStart && slotTime < eventEnd
      })
      
      if (!hasConflict) {
        slots.push(slotTime.toISOString())
      }
    }
  }
  
  console.log('Generated slots:', slots.length)
  
  // If no slots found, return at least one slot for tomorrow
  if (slots.length === 0) {
    const tomorrow = new Date(now)
    tomorrow.setDate(now.getDate() + 1)
    tomorrow.setHours(10, 0, 0, 0)
    slots.push(tomorrow.toISOString())
    console.log('No slots found, using default slot:', tomorrow.toISOString())
  }
  
  return slots.slice(0, 3) // Return top 3 slots
}

function generateMeetingId() {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}



async function sendMeetingEmail(toEmail: string, meetingTitle: string, meetingTime: string, meetingLink: string | null, contactName: string) {
  try {
    console.log('Starting email send process...')
    
    // Use the existing send-email function
    const emailRes = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/send-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Deno.env.get('SUPABASE_ANON_KEY')}`,
      },
      body: JSON.stringify({
        toEmail,
        subject: `Meeting Invitation: ${meetingTitle}`,
                 htmlBody: `
           <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
             <h2 style="color: #333;">Meeting Invitation</h2>
             <p>Hello ${contactName},</p>
             <p>You have been invited to a meeting:</p>
             <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
               <p><strong>Title:</strong> ${meetingTitle}</p>
               <p><strong>Time:</strong> ${new Date(meetingTime).toLocaleString()}</p>
               <p><strong>Duration:</strong> 30 minutes</p>
             </div>
             ${meetingLink ? `
             <div style="text-align: center; margin: 30px 0;">
               <a href="${meetingLink}" style="background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Join Meeting</a>
             </div>
             ` : `
             <div style="text-align: center; margin: 30px 0;">
               <p style="color: #666;">Meeting link will be sent separately</p>
             </div>
             `}
             <p style="color: #666; font-size: 14px;">Best regards,<br>Your CRM Team</p>
           </div>
         `,
         textBody: `
           Meeting Invitation: ${meetingTitle}
           
           Hello ${contactName},
           
           You have been invited to a meeting:
           - Title: ${meetingTitle}
           - Time: ${new Date(meetingTime).toLocaleString()}
           - Duration: 30 minutes
           
           ${meetingLink ? `Join Meeting: ${meetingLink}` : 'Meeting link will be sent separately'}
           
           Best regards,
           Your CRM Team
         `
      }),
    });

    const data = await emailRes.json();
    console.log('Email API response:', data);
    
    if (!emailRes.ok) {
      console.error('Email sending failed:', data);
      return false;
    }
    
    console.log('Email sent successfully:', data);
    return true;
  } catch (error) {
    console.error('Email sending error:', error);
    return false;
  }
} 