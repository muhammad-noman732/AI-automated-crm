import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useAISettings } from './useAISettings';

export interface LeadScoreResult {
  id: string;
  score: number | null;
  level: string | null;
  reasoning: string | null;
}

export interface DealScoreResult {
  id: string;
  score: number | null;
  level: string | null;
  reasoning: string | null;
}

export interface ScheduleCallResult {
  lead: any;
  contactName: string;
  timeSlots: string[];
  calendarEvent: any;
  emailSent: boolean;
}

export interface SummaryResult {
  leads: {
    total: number;
    hot: number;
    warm: number;
    cold: number;
    avgScore: number;
    topLeads: any[];
    statusBreakdown: { [key: string]: number };
    recentLeads: any[];
  };
  deals: {
    total: number;
    totalValue: number;
    avgValue: number;
    stages: { [key: string]: number };
    topDeals: any[];
    closingSoon: any[];
    avgProbability: number;
  };
  activities: {
    recentEvents: any[];
    upcomingEvents: any[];
    pendingTasks: any[];
    completedTasks: any[];
  };
  contacts: {
    total: number;
    recentContacts: any[];
    topCompanies: any[];
  };
  insights: {
    recommendations: string[];
    focusAreas: string[];
    opportunities: string[];
    risks: string[];
  };
}

export const useAIOperations = () => {
  const { user } = useAuth();
  const { isFeatureEnabled } = useAISettings();
  const [isScoring, setIsScoring] = useState(false);
  const [isScheduling, setIsScheduling] = useState(false);

  // Check if AI feature is enabled for current user
  const checkAIFeatureEnabled = async (featureKey: string): Promise<boolean> => {
    if (!user) return false;
    
    // Use the isFeatureEnabled function from useAISettings
    return isFeatureEnabled(featureKey as any);
  };

  // Lead Scoring
  const handleBatchScoreLeads = async () => {
    if (!user) return;
    
    // Check if auto lead scoring is enabled
    const isLeadScoringEnabled = await checkAIFeatureEnabled('autoLeadScoring');
    if (!isLeadScoringEnabled) {
      throw new Error('AI lead scoring is disabled in settings. Please enable it in Settings > AI Settings.');
    }
    
    setIsScoring(true);
    try {
      const res = await fetch(
        `https://nxfppeyhjutuaoicgaug.supabase.co/functions/v1/batch-lead-score`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: user.id }),
        }
      );
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to score leads");
      }
      const data = await res.json();
      return data;
    } catch (err: any) {
      throw new Error(err.message || "Failed to score leads");
    } finally {
      setIsScoring(false);
    }
  };

  // Deal Scoring
  const handleBatchScoreDeals = async () => {
    if (!user) return;
    
    // Check if auto deal scoring is enabled
    const isDealScoringEnabled = await checkAIFeatureEnabled('autoDealScoring');
    if (!isDealScoringEnabled) {
      throw new Error('AI deal scoring is disabled in settings. Please enable it in Settings > AI Settings.');
    }
    
    setIsScoring(true);
    try {
      const res = await fetch(
        `https://nxfppeyhjutuaoicgaug.supabase.co/functions/v1/batch-deal-score`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: user.id }),
        }
      );
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to score deals");
      }
      const data = await res.json();
      return data;
    } catch (err: any) {
      throw new Error(err.message || "Failed to score deals");
    } finally {
      setIsScoring(false);
    }
  };

  // Schedule Call
  const handleScheduleCall = async (): Promise<ScheduleCallResult> => {
    if (!user) {
      throw new Error("User not authenticated");
    }
    
    // Check if smart call scheduling is enabled
    const isCallSchedulingEnabled = await checkAIFeatureEnabled('smartCallScheduling');
    if (!isCallSchedulingEnabled) {
      throw new Error('Smart call scheduling is disabled in settings. Please enable it in Settings > AI Settings.');
    }
    
    // First, check if user has any data
    try {
      const [leadsResponse, dealsResponse] = await Promise.all([
        supabase.from('leads').select('id').eq('user_id', user.id).limit(1),
        supabase.from('deals').select('id').eq('user_id', user.id).limit(1)
      ]);
      
      const hasLeads = leadsResponse.data && leadsResponse.data.length > 0;
      const hasDeals = dealsResponse.data && dealsResponse.data.length > 0;
      
      if (!hasLeads && !hasDeals) {
        throw new Error('No leads or deals found. Please create some leads or deals first before scheduling calls.');
      }
    } catch (error: any) {
      console.error('Error checking user data:', error);
      throw new Error('Unable to verify your data. Please try again.');
    }
    
    setIsScheduling(true);
    try {
      const res = await fetch(
        `https://nxfppeyhjutuaoicgaug.supabase.co/functions/v1/schedule-call`,
        {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ user_id: user.id }),
        }
      );
      
      if (!res.ok) {
        const err = await res.json();
        console.error('Schedule call error:', err);
        throw new Error(err.error || "Failed to schedule call");
      }
      
      const data = await res.json();
      console.log('Schedule call response:', data);

      return {
        lead: data.target,
        contactName: data.target?.contacts ? 
          `${data.target.contacts.first_name} ${data.target.contacts.last_name}` : 
          data.target?.title || 'Unknown Contact',
        timeSlots: [data.timeSlot],
        calendarEvent: data.scheduledCall,
        emailSent: data.emailSent || false
      };

    } catch (err: any) {
      throw new Error(err.message || "Failed to schedule call");
    } finally {
      setIsScheduling(false);
    }
  };

  // Prepare Summary
  const handlePrepareSummary = async (): Promise<SummaryResult> => {
    if (!user) throw new Error("User not authenticated");
    
    // Check if auto summary generation is enabled
    const isSummaryGenerationEnabled = await checkAIFeatureEnabled('autoSummaryGeneration');
    if (!isSummaryGenerationEnabled) {
      throw new Error('Auto summary generation is disabled in settings. Please enable it in Settings > AI Settings.');
    }
    
    try {
      // Get all CRM data
      const [
        { data: leads },
        { data: deals },
        { data: contacts },
        { data: calendarEvents },
        { data: activities }
      ] = await Promise.all([
        supabase.from('leads').select('*').eq('user_id', user.id),
        supabase.from('deals').select('*').eq('user_id', user.id),
        supabase.from('contacts').select('*').eq('user_id', user.id),
        supabase.from('calendar_events').select('*').eq('user_id', user.id),
        supabase.from('activities').select('*').eq('user_id', user.id)
      ]);

      // Process leads data
      const hotLeads = leads?.filter(l => (l as any).ai_level === 'Hot') || [];
      const warmLeads = leads?.filter(l => (l as any).ai_level === 'Warm') || [];
      const coldLeads = leads?.filter(l => (l as any).ai_level === 'Cold') || [];
      const avgScore = leads?.reduce((sum, l) => sum + (l.ai_score || 0), 0) / (leads?.length || 1) || 0;
      const topLeads = leads?.sort((a, b) => (b.ai_score || 0) - (a.ai_score || 0)).slice(0, 3) || [];
      const recentLeads = leads?.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 5) || [];
      
      // Lead status breakdown
      const statusBreakdown = leads?.reduce((acc, lead) => {
        acc[lead.status] = (acc[lead.status] || 0) + 1;
        return acc;
      }, {} as { [key: string]: number }) || {};

      // Process deals data
      const totalValue = deals?.reduce((sum, d) => sum + (d.amount || 0), 0) || 0;
      const avgValue = totalValue / (deals?.length || 1);
      const avgProbability = deals?.reduce((sum, d) => sum + (d.probability || 0), 0) / (deals?.length || 1) || 0;
      const stages = deals?.reduce((acc, d) => {
        acc[d.stage] = (acc[d.stage] || 0) + 1;
        return acc;
      }, {} as { [key: string]: number }) || {};
      const topDeals = deals?.sort((a, b) => (b.amount || 0) - (a.amount || 0)).slice(0, 3) || [];
      
      // Deals closing soon (next 30 days)
      const now = new Date();
      const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      const closingSoon = deals?.filter(d => {
        if (!d.close_date) return false;
        const closeDate = new Date(d.close_date);
        return closeDate >= now && closeDate <= thirtyDaysFromNow;
      }) || [];

      // Process activities
      const nowMinus7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const nowPlus30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      
      const recentEvents = calendarEvents?.filter(e => new Date(e.start_time) < now && new Date(e.start_time) >= nowMinus7Days) || [];
      const upcomingEvents = calendarEvents?.filter(e => new Date(e.start_time) > now && new Date(e.start_time) <= nowPlus30Days) || [];
      const pendingTasks = activities?.filter(a => !a.completed && new Date(a.due_date || 0) > now) || [];
      const completedTasks = activities?.filter(a => a.completed && new Date(a.created_at) >= nowMinus7Days) || [];

      // Process contacts
      const recentContacts = contacts?.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 5) || [];
      const topCompanies = contacts?.reduce((acc, contact) => {
        if (contact.company) {
          acc[contact.company] = (acc[contact.company] || 0) + 1;
        }
        return acc;
      }, {} as { [key: string]: number }) || {};

      // Generate AI insights
      const recommendations = [];
      const focusAreas = [];
      const opportunities = [];
      const risks = [];

      // Lead insights
      if (hotLeads.length > 0) {
        recommendations.push(`Focus on ${hotLeads.length} hot leads for immediate conversion`);
        opportunities.push(`${hotLeads.length} high-probability leads ready for proposal`);
      }
      if (coldLeads.length > hotLeads.length) {
        focusAreas.push(`Re-engage ${coldLeads.length} cold leads with personalized content`);
        risks.push(`High number of cold leads (${coldLeads.length}) may indicate pipeline issues`);
      }
      if (avgScore < 50) {
        focusAreas.push(`Improve lead quality - average score is ${avgScore.toFixed(1)}/100`);
      }

      // Deal insights
      if (totalValue > 0) {
        recommendations.push(`Pipeline value: $${totalValue.toLocaleString()} - focus on high-value deals`);
      }
      if (closingSoon.length > 0) {
        opportunities.push(`${closingSoon.length} deals closing in next 30 days`);
        recommendations.push(`Prepare proposals for ${closingSoon.length} deals closing soon`);
      }
      if (avgProbability < 50) {
        risks.push(`Low average deal probability (${avgProbability.toFixed(1)}%) - need better qualification`);
      }

      // Activity insights
      if (upcomingEvents.length > 0) {
        recommendations.push(`Prepare for ${upcomingEvents.length} upcoming meetings`);
      }
      if (pendingTasks.length > 5) {
        focusAreas.push(`Complete ${pendingTasks.length} pending tasks to improve productivity`);
      }
      if (completedTasks.length < 3) {
        focusAreas.push(`Increase activity completion rate - only ${completedTasks.length} tasks completed this week`);
      }

      // Contact insights
      if (recentContacts.length > 0) {
        opportunities.push(`${recentContacts.length} new contacts added recently`);
      }

      return {
        leads: {
          total: leads?.length || 0,
          hot: hotLeads.length,
          warm: warmLeads.length,
          cold: coldLeads.length,
          avgScore,
          topLeads,
          statusBreakdown,
          recentLeads
        },
        deals: {
          total: deals?.length || 0,
          totalValue,
          avgValue,
          stages,
          topDeals,
          closingSoon,
          avgProbability
        },
        activities: {
          recentEvents,
          upcomingEvents,
          pendingTasks,
          completedTasks
        },
        contacts: {
          total: contacts?.length || 0,
          recentContacts,
          topCompanies: Object.entries(topCompanies).map(([company, count]) => ({ company, count }))
        },
        insights: {
          recommendations,
          focusAreas,
          opportunities,
          risks
        }
      };

    } catch (error: any) {
      throw new Error(`Failed to prepare summary: ${error.message}`);
    }
  };

  // Generate time slots helper
  const generateTimeSlots = () => {
    const slots = [];
    const now = new Date();
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    // Generate slots for next 5 business days
    for (let i = 1; i <= 5; i++) {
      const date = new Date(now);
      date.setDate(now.getDate() + i);
      
      // Skip weekends
      if (date.getDay() === 0 || date.getDay() === 6) continue;
      
      const dayName = days[date.getDay()];
      const formattedDate = date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        month: 'short', 
        day: 'numeric' 
      });
      
      // Add morning and afternoon slots
      slots.push(`${formattedDate} 10:00 AM`);
      slots.push(`${formattedDate} 2:00 PM`);
    }
    
    return slots.slice(0, 6); // Return top 6 slots
  };

  return {
    isScoring,
    isScheduling,
    handleBatchScoreLeads,
    handleBatchScoreDeals,
    handleScheduleCall,
    handlePrepareSummary,
  };
}; 