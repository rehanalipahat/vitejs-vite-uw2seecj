import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://wmunvuhxyvftjkufeaiu.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndtdW52dWh4eXZmdGprdWZlYWl1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg0MzUxOTQsImV4cCI6MjA5NDAxMTE5NH0.bVCczw1-F7nOYffX0E_wge5N11L6-H0p5AhIU19Y1zc';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
