import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// DEBUGGING: Print keys to the console
console.log("-----------------------------------");
console.log("Supabase URL:", supabaseUrl); 
console.log("Supabase Key:", supabaseKey ? "Loaded (Hidden)" : "MISSING ❌");
console.log("-----------------------------------");

export const supabase = createClient(supabaseUrl, supabaseKey)