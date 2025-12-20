import { supabase } from "../supabase";

export const messageListener = (
  chatroomId: string,
  userId: string,
  avatarURL: string,
  callback: (message: any) => void
) => {
  const channel = supabase
    .channel(`realtime-messaging-${chatroomId}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "Messages",
        filter: `chatroom_id=eq.${chatroomId}`,
      },
      (payload) => {
        if (payload.new.system || payload.new.sender_id !== userId) {
          const formattedMessage = {
            _id: payload.new.id,
            text: payload.new.text || "",
            createdAt: payload.new.created_at,
            user: {
              _id: payload.new.sender_id,
              avatar: avatarURL,
            },
            system: payload.new.system || false,
          };
          callback(formattedMessage);
        }
      }
    )
    .subscribe();

  return channel;
};
