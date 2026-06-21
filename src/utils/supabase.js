import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://tnbzhoefnwhcfjcfctdl.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRuYnpob2VmbndoY2ZqY2ZjdGRsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIwNDE3MzcsImV4cCI6MjA5NzYxNzczN30.cLZgMIqUolNoru4KxNDo3ser569wrcwnxJjeyUizxlo";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
