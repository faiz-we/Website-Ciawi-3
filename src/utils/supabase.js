import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://wkogdlwcxlcltsmkgsvk.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indrb2dkbHdjeGxjbHRzbWtnc3ZrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIwNDczMTUsImV4cCI6MjA5NzYyMzMxNX0.haG43RwDH0ne_DiLjtzOXgtohhBs93jFSrj2B4wn4hE";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
