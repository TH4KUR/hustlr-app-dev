import { supabase } from "../supabase";

export const updateStatus = async (matchId: string, status: string) => {
  const { data, error } = await supabase
    .from("Matches")
    .update({ status: status })
    .eq("id", matchId)
    .select()
    .single();

  return { data, error };
};
