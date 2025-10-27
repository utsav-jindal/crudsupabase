import { createClient } from "@supabase/supabase-js";

// Replace these with your ACTUAL Supabase credentials
const supabaseUrl = "https://zzcfjvowvexekveezalp.supabase.co"
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp6Y2Zqdm93dmV4ZWt2ZWV6YWxwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjExODI4MjIsImV4cCI6MjA3Njc1ODgyMn0.Npr3766vxUpf7F5VJ3EyD9xmNUDEH8-Xgl9OLOUfi7Y"
export const supabase = createClient(supabaseUrl, supabaseKey);
