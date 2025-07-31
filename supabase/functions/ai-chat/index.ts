import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    });
  }

  try {
    const { message, user_id } = await req.json();
    console.log('Received message:', message, 'from user:', user_id);
    
    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Fetch CRM data for the user
    let crmContext = '';
    if (user_id) {
      try {
        const [leadsResponse, dealsResponse, contactsResponse] = await Promise.all([
          supabase.from('leads').select('*').eq('user_id', user_id).limit(10),
          supabase.from('deals').select('*').eq('user_id', user_id).limit(10),
          supabase.from('contacts').select('*').eq('user_id', user_id).limit(10)
        ]);
        
        const leads = leadsResponse.data || [];
        const deals = dealsResponse.data || [];
        const contacts = contactsResponse.data || [];
        
        crmContext = `
CRM Data Summary:
- Total Leads: ${leads.length}
- Total Deals: ${deals.length}
- Total Contacts: ${contacts.length}

Recent Leads: ${leads.slice(0, 3).map(l => `${l.title} (${l.status})`).join(', ')}
Recent Deals: ${deals.slice(0, 3).map(d => `${d.title} ($${d.amount})`).join(', ')}
Recent Contacts: ${contacts.slice(0, 3).map(c => `${c.first_name} ${c.last_name}`).join(', ')}

Use this CRM data to provide relevant, contextual responses about the user's sales pipeline, leads, deals, and contacts.
`;
      } catch (error) {
        console.error('Error fetching CRM data:', error);
        crmContext = 'CRM data unavailable. Provide general CRM assistance.';
      }
    }
    
    // Get Groq API key from environment
    const groqApiKey = Deno.env.get('GROQ_API_KEY');
    console.log('Groq API key exists:', !!groqApiKey);
    
    if (!groqApiKey) {
      return new Response(JSON.stringify({ 
        error: 'Groq API key not configured',
        message: 'Please set GROQ_API_KEY in Supabase secrets'
      }), {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }

    console.log('Calling Groq API...');
    
    // Call Groq API directly
    const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${groqApiKey}`,
      },
      body: JSON.stringify({
        model: 'meta-llama/llama-4-scout-17b-16e-instruct',
        messages: [
          {
            role: 'system',
            content: `You are a helpful AI assistant for a CRM system. You have access to the user's CRM data and should provide relevant, contextual responses about their sales pipeline, leads, deals, and contacts.

${crmContext}

Keep responses concise, helpful, and focused on the user's CRM data. If they ask about leads, deals, contacts, or sales activities, use the provided CRM context to give specific, relevant answers.`
          },
          {
            role: 'user',
            content: message
          }
        ],
        temperature: 0.7,
        max_tokens: 300,
        stream: true
      })
    });

    if (!groqResponse.ok) {
      const errorText = await groqResponse.text();
      console.error('Groq API error:', groqResponse.status, errorText);
      throw new Error(`Groq API error: ${groqResponse.status} - ${errorText}`);
    }

    console.log('Groq API success, returning stream');
    
    // Return the streaming response directly
    return new Response(groqResponse.body, {
      headers: {
        'Content-Type': 'text/plain',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    });
    
  } catch (error) {
    console.error('Groq Chat Error:', error);
    return new Response(JSON.stringify({ 
      error: 'Failed to get AI response',
      details: error.message 
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  }
});