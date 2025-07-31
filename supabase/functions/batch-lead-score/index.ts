import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from 'npm:@supabase/supabase-js';

console.log("Hello from Functions!")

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
    const { user_id } = await req.json();
    if (!user_id) {
      return new Response(JSON.stringify({ error: 'Missing user_id' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      });
    }

    // Supabase client setup...
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!supabaseUrl || !serviceRoleKey) {
      return new Response(JSON.stringify({ error: 'Supabase env vars not set' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      });
    }
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Fetch all leads for the user
    const { data: leads, error } = await supabase
      .from('leads')
      .select('*')
      .eq('user_id', user_id);
    if (error) throw error;
    if (!leads || leads.length === 0) {
      return new Response(JSON.stringify({ error: 'No leads found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      });
    }

    // Groq API setup
    const groqApiKey = Deno.env.get('GROQ_API_KEY');
    if (!groqApiKey) {
      return new Response(JSON.stringify({ error: 'Groq API key not set' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      });
    }

    // Score each lead
    const results: Array<{id: string, score: number | null, level: string | null, reasoning: string | null}> = [];
    let hot = 0, warm = 0, cold = 0, totalScore = 0;
    
    for (const lead of leads) {
      console.log(`Processing lead: ${lead.id} - ${lead.name}`);
      
      // Create a better prompt with specific lead data
      const leadInfo = {
        name: lead.name || 'Unknown',
        email: lead.email || 'No email',
        company: lead.company || 'No company',
        status: lead.status || 'new',
        phone: lead.phone || 'No phone',
        source: lead.source || 'unknown',
        notes: lead.notes || 'No notes'
      };
      
      const prompt = `Analyze this CRM lead and provide a score and classification.

Lead Information:
- Name: ${leadInfo.name}
- Email: ${leadInfo.email}
- Company: ${leadInfo.company}
- Status: ${leadInfo.status}
- Phone: ${leadInfo.phone}
- Source: ${leadInfo.source}
- Notes: ${leadInfo.notes}

Scoring Criteria:
- Score 0-100 based on lead quality, engagement potential, and conversion likelihood
- Level: "Hot" (80-100), "Warm" (50-79), "Cold" (0-49)
- Consider: email quality, company info, status, source, notes

IMPORTANT: Respond ONLY with valid JSON in this exact format:
{"score": 75, "level": "Warm", "reasoning": "Good company info, qualified status"}`;

      try {
        const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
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
                content: 'You are a CRM lead scoring expert. Always respond with valid JSON only. Never include explanations outside the JSON.' 
              },
              { role: 'user', content: prompt },
            ],
            temperature: 0.3, // Lower temperature for more consistent responses
            max_tokens: 150,
            stream: false,
          }),
        });

        if (!groqRes.ok) {
          throw new Error(`Groq API error: ${groqRes.status}`);
        }

        const groqJson = await groqRes.json();
        console.log(`Groq response for lead ${lead.id}:`, groqJson.choices?.[0]?.message?.content);
        
        let score: number | null = null;
        let level: string | null = null;
        let reasoning: string | null = null;
        
        try {
          const content = groqJson.choices?.[0]?.message?.content || '{}';
          console.log(`Raw AI content: ${content}`);
          
          // Try to extract JSON from the response (in case AI adds extra text)
          const jsonMatch = content.match(/\{.*\}/s);
          const jsonStr = jsonMatch ? jsonMatch[0] : content;
          
          const parsed = JSON.parse(jsonStr);
          score = parsed.score;
          level = parsed.level;
          reasoning = parsed.reasoning || '';
          
          console.log(`Parsed successfully: score=${score}, level=${level}`);
          
        } catch (parseError) {
          console.error(`JSON parsing failed for lead ${lead.id}:`, parseError);
          console.error(`Raw content was:`, groqJson.choices?.[0]?.message?.content);
          
          // Fallback scoring based on lead data
          score = generateFallbackScore(leadInfo);
          level = score >= 80 ? 'Hot' : score >= 50 ? 'Warm' : 'Cold';
          reasoning = `Fallback scoring: ${score}/100 based on lead data quality`;
        }

        // Update lead in DB
        await supabase.from('leads').update({
          ai_score: score,
          ai_level: level,
          ai_reasoning: reasoning,
          scored_at: new Date().toISOString(),
        }).eq('id', lead.id);

        // Tally results
        if (level === 'Hot') hot++;
        else if (level === 'Warm') warm++;
        else if (level === 'Cold') cold++;
        
        if (typeof score === 'number') totalScore += score;
        
        results.push({ id: lead.id, score, level, reasoning });
        
      } catch (error) {
        console.error(`Error processing lead ${lead.id}:`, error);
        
        // Fallback scoring
        const fallbackScore = generateFallbackScore(leadInfo);
        const fallbackLevel = fallbackScore >= 80 ? 'Hot' : fallbackScore >= 50 ? 'Warm' : 'Cold';
        const fallbackReasoning = `Error occurred: ${error.message}. Using fallback scoring.`;
        
        // Update DB with fallback
        await supabase.from('leads').update({
          ai_score: fallbackScore,
          ai_level: fallbackLevel,
          ai_reasoning: fallbackReasoning,
          scored_at: new Date().toISOString(),
        }).eq('id', lead.id);
        
        // Tally fallback results
        if (fallbackLevel === 'Hot') hot++;
        else if (fallbackLevel === 'Warm') warm++;
        else if (fallbackLevel === 'Cold') cold++;
        
        totalScore += fallbackScore;
        results.push({ id: lead.id, score: fallbackScore, level: fallbackLevel, reasoning: fallbackReasoning });
      }
    }
    
    const avgScore = results.length ? (totalScore / results.length) : 0;
    
    // Return summary and details
    return new Response(JSON.stringify({
      summary: { total: results.length, hot, warm, cold, avgScore },
      leads: results
    }), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (error) {
    console.error('Function error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    });
  }
});

// Fallback scoring function
function generateFallbackScore(leadInfo: any): number {
  let score = 50; // Base score
  
  // Email quality
  if (leadInfo.email && leadInfo.email.includes('@') && !leadInfo.email.includes('example')) {
    score += 10;
  }
  
  // Company info
  if (leadInfo.company && leadInfo.company.length > 2) {
    score += 15;
  }
  
  // Status quality
  if (leadInfo.status === 'qualified' || leadInfo.status === 'proposal') {
    score += 20;
  } else if (leadInfo.status === 'contacted') {
    score += 10;
  }
  
  // Phone number
  if (leadInfo.phone && leadInfo.phone.length > 10) {
    score += 5;
  }
  
  // Notes quality
  if (leadInfo.notes && leadInfo.notes.length > 10) {
    score += 5;
  }
  
  // Source quality
  if (leadInfo.source === 'website' || leadInfo.source === 'referral') {
    score += 5;
  }
  
  return Math.min(100, Math.max(0, score));
}

