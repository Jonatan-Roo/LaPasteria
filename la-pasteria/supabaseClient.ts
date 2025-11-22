import { createClient } from '@supabase/supabase-js';

// Credentials provided in the prompt
const SUPABASE_URL = 'https://azwqrjeyouepxpqahzrj.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF6d3FyamV5b3VlcHhwcWFoenJqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM3MjQ1NTQsImV4cCI6MjA3OTMwMDU1NH0.sQrmxxIUx6n2LeHFU485ppy2p6WlyIakksoEBNOP41E';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);