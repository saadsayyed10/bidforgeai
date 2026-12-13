import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://vehmadfogackojoaiqsp.supabase.co";
const supabaseKey = "sb_publishable_FIj8R7i2JJ8ZvJJgpGRrvg_TMT_qWz4";

export const supabase = createClient(supabaseUrl, supabaseKey);
