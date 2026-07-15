-- Seeding data with an anonymous DO block to dynamically fetch the user ID
DO $$ 
DECLARE 
  uid UUID;
  contact1 UUID := gen_random_uuid();
  contact2 UUID := gen_random_uuid();
  contact3 UUID := gen_random_uuid();
  contact4 UUID := gen_random_uuid();
  contact5 UUID := gen_random_uuid();
  lead1 UUID := gen_random_uuid();
  lead2 UUID := gen_random_uuid();
  lead3 UUID := gen_random_uuid();
BEGIN
  -- Get the first registered user id
  SELECT id INTO uid FROM auth.users LIMIT 1;
  
  IF uid IS NULL THEN
    RAISE EXCEPTION 'No user found in auth.users! PLEASE CREATE A USER IN YOUR SUPABASE DASHBOARD (Authentication > Users > Add User) before running this script.';
    RETURN;
  END IF;

  RAISE NOTICE 'Seeding data for user ID: %', uid;

  -- Clean up existing data for this user to make the script safely re-runnable
  DELETE FROM public.calendar_events WHERE user_id = uid;
  DELETE FROM public.deals WHERE user_id = uid;
  DELETE FROM public.leads WHERE user_id = uid;
  DELETE FROM public.contacts WHERE user_id = uid;

  -- Insert 5 demo Contacts
  INSERT INTO public.contacts (id, user_id, first_name, last_name, email, phone, company, title, contact_type) VALUES
  (contact1, uid, 'Michael', 'Scott', 'michael@dundermifflin.com', '555-0123', 'Dunder Mifflin', 'Regional Manager', 'customer'),
  (contact2, uid, 'Pam', 'Beesly', 'pam@dundermifflin.com', '555-0124', 'Dunder Mifflin', 'Office Administrator', 'lead'),
  (contact3, uid, 'Jim', 'Halpert', 'jim@dundermifflin.com', '555-0125', 'Dunder Mifflin', 'Sales Rep', 'partner'),
  (contact4, uid, 'Dwight', 'Schrute', 'dwight@dundermifflin.com', '555-0126', 'Schrute Farms', 'Owner', 'vendor'),
  (contact5, uid, 'Andy', 'Bernard', 'andy@dundermifflin.com', '555-0127', 'Dunder Mifflin', 'Sales Manager', 'lead');

  -- Insert 3 demo Leads
  INSERT INTO public.leads (id, user_id, contact_id, title, company, value, status, source, notes, ai_score, priority) VALUES
  (lead1, uid, contact2, 'New Copier Procurement', 'Dunder Mifflin', 5000.00, 'new', 'Website', 'Interested in bulk order of premium paper', 85, 'high'),
  (lead2, uid, contact5, 'Consulting Services', 'Dunder Mifflin', 12000.00, 'contacted', 'Referral', 'Needs a full audit next month', 92, 'urgent'),
  (lead3, uid, contact4, 'Beet Supply Chain Software', 'Schrute Farms', 2500.00, 'qualified', 'Direct Mail', 'Needs CRM to track farm metrics', 60, 'medium');

  -- Insert 3 demo Deals
  INSERT INTO public.deals (user_id, contact_id, lead_id, title, amount, stage, probability, close_date) VALUES
  (uid, contact1, NULL, 'Enterprise License Renewal', 25000.00, 'negotiation', 80, CURRENT_DATE + INTERVAL '15 days'),
  (uid, contact2, lead1, 'Printer Lease Agreement', 4500.00, 'proposal', 50, CURRENT_DATE + INTERVAL '30 days'),
  (uid, contact3, NULL, 'Sales Training Package', 8000.00, 'closed_won', 100, CURRENT_DATE - INTERVAL '2 days');

  -- Insert Some Calendar Events
  INSERT INTO public.calendar_events (user_id, contact_id, title, description, start_time, end_time, meeting_type) VALUES
  (uid, contact1, 'Q3 Review Meeting', 'Reviewing the progress and targets for Q3.', CURRENT_TIMESTAMP + INTERVAL '1 day', CURRENT_TIMESTAMP + INTERVAL '1 day 1 hour', 'video_call'),
  (uid, contact4, 'Site Visit', 'Tour of the farm.', CURRENT_TIMESTAMP + INTERVAL '3 days', CURRENT_TIMESTAMP + INTERVAL '3 days 2 hours', 'in_person');

END $$;
