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
    const { toEmail, meetingTitle, meetingTime, meetingLink, contactName } = await req.json();
    console.log('📧 Email request received:');
    console.log('📧 To:', toEmail);
    console.log('📧 Subject:', meetingTitle);
    console.log('📧 Meeting link:', meetingLink);
    console.log('📧 Contact name:', contactName);
    
    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');

    if (!RESEND_API_KEY) {
      throw new Error('RESEND_API_KEY not configured');
    }

    const emailRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'Your CRM <onboarding@resend.dev>',
        to: toEmail,
        subject: `Meeting Invitation: ${meetingTitle}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Meeting Invitation</h2>
            <p>Hello ${contactName},</p>
            <p>You have been invited to a meeting:</p>
            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p><strong>Title:</strong> ${meetingTitle}</p>
              <p><strong>Time:</strong> ${new Date(meetingTime).toLocaleString()}</p>
              <p><strong>Duration:</strong> 30 minutes</p>
            </div>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${meetingLink}" style="background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Join Meeting</a>
            </div>
            <p style="color: #666; font-size: 14px;">Best regards,<br>Your CRM Team</p>
          </div>
        `,
        text: `
          Meeting Invitation: ${meetingTitle}
          
          Hello ${contactName},
          
          You have been invited to a meeting:
          - Title: ${meetingTitle}
          - Time: ${new Date(meetingTime).toLocaleString()}
          - Duration: 30 minutes
          
          Join Meeting: ${meetingLink}
          
          Best regards,
          Your CRM Team
        `
      }),
    });

    const data = await emailRes.json();
    
    if (!emailRes.ok) {
      console.error('❌ Email sending failed:', data);
      throw new Error(`Email sending failed: ${data.message}`);
    }

    console.log('✅ Email sent successfully to:', toEmail);
    console.log('✅ Resend response:', data);

    return new Response(JSON.stringify({ success: true, data }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
}) 