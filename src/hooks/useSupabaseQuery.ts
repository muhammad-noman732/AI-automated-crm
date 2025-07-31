import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const useLeads = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['leads', user?.id],
    queryFn: async () => {
      if (!user) throw new Error('Not authenticated');
      
      const { data, error } = await supabase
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
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
};

export const useDeals = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['deals', user?.id],
    queryFn: async () => {
      if (!user) throw new Error('Not authenticated');
      
      const { data, error } = await supabase
        .from('deals')
        .select(`
          id,
          user_id,
          contact_id,
          lead_id,
          title,
          amount,
          stage,
          probability,
          close_date,
          notes,
          created_at,
          updated_at,
          priority,
          ai_score,
          next_action,
          next_action_date,
          contacts:contact_id (
            first_name,
            last_name,
            email,
            company
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
};

export const useMessages = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['messages', user?.id],
    queryFn: async () => {
      if (!user) throw new Error('Not authenticated');
      
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          contacts:contact_id (
            first_name,
            last_name,
            email,
            company
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
};

export const useCalendarEvents = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['calendar_events', user?.id],
    queryFn: async () => {
      if (!user) throw new Error('Not authenticated');
      
      const { data, error } = await supabase
        .from('calendar_events')
        .select(`
          *,
          contacts:contact_id (
            first_name,
            last_name,
            email,
            company
          )
        `)
        .eq('user_id', user.id)
        .order('start_time', { ascending: true });
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
};

export const useContacts = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['contacts', user?.id],
    queryFn: async () => {
      if (!user) throw new Error('Not authenticated');
      const { data, error } = await supabase
        .from('contacts')
        .select('*')
        .eq('user_id', user.id)
        .order('first_name', { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
};

// Add this type for notification preferences
export type NotificationPreferences = {
  id: string;
  user_id: string;
  new_lead: boolean;
  lead_update: boolean;
  email: boolean;
  created_at?: string;
  updated_at?: string;
};

// for setting th notification preferences

export const useNotificationPreferences = () => {
  const { user } = useAuth();
  return useQuery<NotificationPreferences | null>({
    queryKey: ['notification_preferences', user?.id],
    queryFn: async () => {
      if (!user) throw new Error('Not authenticated');
      const { data, error } = await supabase
        .from('setting_notification_preference')
        .select('*')
        .eq('user_id', user.id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!user, // only run if user exists
  });
};

// updating setting_notification_preference
export const useUpdateNotificationPreferences = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ user_id, updates }) => {
      const { data, error } = await supabase
        .from('setting_notification_preference')
        .update(updates)
        .eq('user_id', user_id)
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      // Invalidate and refetch
      queryClient.invalidateQueries(['notification_preferences', variables.user_id]);
    }
  });
};


export const useCreateLead = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (leadData: any) => {
      if (!user) throw new Error('Not authenticated');
      
      const { data, error } = await supabase
        .from('leads')
        .insert([{ ...leadData, user_id: user.id }])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads', user?.id] });
    },
  });
};

export const useCreateDeal = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (dealData: any) => {
      if (!user) throw new Error('Not authenticated');
      
      const { data, error } = await supabase
        .from('deals')
        .insert([{ ...dealData, user_id: user.id }])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deals', user?.id] });
    },
  });
};

export const useCreateContact = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (contactData: any) => {
      if (!user) throw new Error('Not authenticated');
      
      const { data, error } = await supabase
        .from('contacts')
        .insert([{ ...contactData, user_id: user.id }])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts', user?.id] });
    },
  });
};

export const useCreateCalendarEvents = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth(); // <-- Correct destructuring
  return useMutation({
    mutationFn: async (calendarData: any) => {
      if (!user) {
        throw new Error('unAuthorized');
      }
      const { data, error } = await supabase
        .from('calendar_events')
        .insert([{ ...calendarData, user_id: user.id }]) // <-- user.id is now defined
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar_events', user?.id] });
    },
  });
};

export const useUpdateCalendarEvent = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async ({ id, ...updateData }: any) => {
      if (!user) throw new Error('Not authenticated');
      const { data, error } = await supabase
        .from('calendar_events')
        .update(updateData)
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar_events', user?.id] });
    },
  });
};

export const useCreateMessage = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (messageData: any) => {
      if (!user) throw new Error('Not authenticated');
      const { data, error } = await supabase
        .from('messages')
        .insert([{ ...messageData, user_id: user.id }])
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', user?.id] });
    },
  });
};

// Scheduled Calls
export const useScheduledCalls = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['scheduled_calls', user?.id],
    queryFn: async () => {
      if (!user) throw new Error('Not authenticated');
      const { data, error } = await supabase
        .from('scheduled_calls')
        .select(`
          *,
          leads:lead_id (*),
          deals:deal_id (*),
          contacts:contact_id (*)
        `)
        .eq('user_id', user.id)
        .order('scheduled_time', { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
};


