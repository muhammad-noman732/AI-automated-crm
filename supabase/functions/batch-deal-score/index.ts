import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from 'npm:@supabase/supabase-js';

console.log("Hello from Deal Scoring Function!")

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

    // Supabase client setup
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!supabaseUrl || !serviceRoleKey) {
      return new Response(JSON.stringify({ error: 'Supabase env vars not set' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      });
    }
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Fetch all deals for the user with related data
    const { data: deals, error } = await supabase
      .from('deals')
      .select(`
        *,
        contacts:contact_id (
          first_name,
          last_name,
          email,
          company
        ),
        leads:lead_id (
          ai_score,
          ai_level,
          status
        )
      `)
      .eq('user_id', user_id);

    if (error) throw error;
    if (!deals || deals.length === 0) {
      return new Response(JSON.stringify({ error: 'No deals found' }), {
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

    // Score each deal
    const results = [];
    let hot = 0, warm = 0, cold = 0, totalScore = 0;

    for (const deal of deals) {
      console.log(`Processing deal: ${deal.id} - ${deal.title}`);

      // Create deal info object
      const dealInfo = {
        title: deal.title || 'Unknown',
        amount: deal.amount || 0,
        stage: deal.stage || 'prospecting',
        probability: deal.probability || 0,
        close_date: deal.close_date || null,
        notes: deal.notes || 'No notes',
        contact_name: deal.contacts ? `${deal.contacts.first_name} ${deal.contacts.last_name}` : 'Unknown',
        contact_company: deal.contacts?.company || 'No company',
        lead_score: deal.leads?.ai_score || 0,
        lead_level: deal.leads?.ai_level || 'Unknown',
        lead_status: deal.leads?.status || 'Unknown'
      };

      // Calculate days until close
      const daysUntilClose = dealInfo.close_date ?
        Math.ceil((new Date(dealInfo.close_date).getTime() - new Date().getTime()) / (1000 * 3600 * 24)) :
        null;

      const prompt = `Analyze this CRM deal and provide a score and classification.

Deal Information:
- Title: ${dealInfo.title}
- Amount: $${dealInfo.amount.toLocaleString()}
- Stage: ${dealInfo.stage}
- Probability: ${dealInfo.probability}%
- Close Date: ${dealInfo.close_date || 'Not set'}
- Days Until Close: ${daysUntilClose !== null ? daysUntilClose : 'Not set'}
- Contact: ${dealInfo.contact_name} (${dealInfo.contact_company})
- Connected Lead Score: ${dealInfo.lead_score}/100 (${dealInfo.lead_level})
- Notes: ${dealInfo.notes}

Scoring Criteria:
- Score 0-100 based on conversion likelihood and value
- Level: "Hot" (80-100), "Warm" (50-79), "Cold" (0-49)
- Consider: deal value, stage progression, probability, time to close, lead quality
- Higher value deals get higher base scores
- Later stages (negotiation, proposal) score higher
- Higher probability increases score
- Closer close dates increase urgency score
- Connected lead quality affects score

IMPORTANT: Respond ONLY with valid JSON in this exact format:
{"score": 75, "level": "Warm", "reasoning": "High value deal, good stage progression"}`;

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
                content: 'You are a CRM deal scoring expert. Always respond with valid JSON only. Never include explanations outside the JSON.'
              },
              { role: 'user', content: prompt },
            ],
            temperature: 0.3,
            max_tokens: 150,
            stream: false,
          }),
        });

        if (!groqRes.ok) {
          throw new Error(`Groq API error: ${groqRes.status}`);
        }

        const groqJson = await groqRes.json();
        console.log(`Groq response for deal ${deal.id}:`, groqJson.choices?.[0]?.message?.content);

        let score: number | null = null;
        let level: string | null = null;
        let reasoning: string | null = null;

        try {
          const content = groqJson.choices?.[0]?.message?.content || '{}';
          console.log(`Raw AI content: ${content}`);

          // Try to extract JSON from the response
          const jsonMatch = content.match(/\{.*\}/s);
          const jsonStr = jsonMatch ? jsonMatch[0] : content;

          const parsed = JSON.parse(jsonStr);
          score = parsed.score;
          level = parsed.level;
          reasoning = parsed.reasoning || '';

          console.log(`Parsed successfully: score=${score}, level=${level}`);

        } catch (parseError) {
          console.error(`JSON parsing failed for deal ${deal.id}:`, parseError);
          console.error(`Raw content was:`, groqJson.choices?.[0]?.message?.content);

          // Fallback scoring based on deal data
          score = generateFallbackDealScore(dealInfo, daysUntilClose);
          level = score >= 80 ? 'Hot' : score >= 50 ? 'Warm' : 'Cold';
          reasoning = `Fallback scoring: ${score}/100 based on deal data quality`;
        }

        // Update deal in DB
        await supabase.from('deals').update({
          ai_score: score,
          ai_level: level,
          ai_reasoning: reasoning,
          scored_at: new Date().toISOString(),
        }).eq('id', deal.id);

        // Tally results
        if (level === 'Hot') hot++;
        else if (level === 'Warm') warm++;
        else if (level === 'Cold') cold++;

        if (typeof score === 'number') totalScore += score;

        results.push({ id: deal.id, score, level, reasoning });

      } catch (error) {
        console.error(`Error processing deal ${deal.id}:`, error);

        // Fallback scoring
        const fallbackScore = generateFallbackDealScore(dealInfo, daysUntilClose);
        const fallbackLevel = fallbackScore >= 80 ? 'Hot' : fallbackScore >= 50 ? 'Warm' : 'Cold';
        const fallbackReasoning = `Error occurred: ${error.message}. Using fallback scoring.`;

        // Update DB with fallback
        await supabase.from('deals').update({
          ai_score: fallbackScore,
          ai_level: fallbackLevel,
          ai_reasoning: fallbackReasoning,
          scored_at: new Date().toISOString(),
        }).eq('id', deal.id);

        // Tally fallback results
        if (fallbackLevel === 'Hot') hot++;
        else if (fallbackLevel === 'Warm') warm++;
        else if (fallbackLevel === 'Cold') cold++;

        totalScore += fallbackScore;
        results.push({ id: deal.id, score: fallbackScore, level: fallbackLevel, reasoning: fallbackReasoning });
      }
    }

    const avgScore = results.length ? (totalScore / results.length) : 0;

    // Return summary and details
    return new Response(JSON.stringify({
      summary: { total: results.length, hot, warm, cold, avgScore },
      deals: results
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

// Fallback deal scoring function
function generateFallbackDealScore(dealInfo: any, daysUntilClose: number | null): number {
  let score = 50; // Base score

  // Deal value (higher = better)
  if (dealInfo.amount > 10000) score += 20;
  else if (dealInfo.amount > 5000) score += 15;
  else if (dealInfo.amount > 1000) score += 10;

  // Stage progression
  if (dealInfo.stage === 'negotiation') score += 25;
  else if (dealInfo.stage === 'proposal') score += 20;
  else if (dealInfo.stage === 'qualification') score += 15;
  else if (dealInfo.stage === 'prospecting') score += 5;

  // Probability
  if (dealInfo.probability > 80) score += 15;
  else if (dealInfo.probability > 60) score += 10;
  else if (dealInfo.probability > 40) score += 5;

  // Time to close (urgency)
  if (daysUntilClose !== null) {
    if (daysUntilClose <= 30) score += 10;
    else if (daysUntilClose <= 90) score += 5;
  }

  // Connected lead quality
  if (dealInfo.lead_score > 80) score += 10;
  else if (dealInfo.lead_score > 60) score += 5;

  // Notes quality
  if (dealInfo.notes && dealInfo.notes.length > 20) score += 5;

  return Math.min(100, Math.max(0, score));
}
