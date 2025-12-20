import { supabase } from "../supabase";

export const statusListener = (matchId: string, callback: Function) => {
  const channel = supabase
    .channel(`status-updates-${matchId}`)
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "Matches",
        filter: `id=eq.${matchId}`,
      },
      (payload) => {
        if (payload.old.status !== payload.new.status) {
          callback(payload.new.status);
        }
      }
    )
    .subscribe();

  return channel;
};
