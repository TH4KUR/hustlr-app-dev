import { supabase } from "../supabase";

export const removeChannel = (channel: any) => supabase.removeChannel(channel);
