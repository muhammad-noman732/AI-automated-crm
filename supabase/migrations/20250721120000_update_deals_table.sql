-- Migration: Add AI and workflow fields to deals table
ALTER TABLE public.deals
  ADD COLUMN ai_score INTEGER DEFAULT 0,
  ADD COLUMN priority priority_level DEFAULT 'medium',
  ADD COLUMN next_action TEXT,
  ADD COLUMN next_action_date DATE; 