
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://noeupeiuttpcjakyklsx.supabase.co";

const SUPABASE_KEY = "sb_publishable_-EGSgeJaQYQ23tsNpYWoLA_sIA8opql";

console.log("Connecting to CampusFlow Supabase...");

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

console.log("Supabase client initialized:", !!supabase);
