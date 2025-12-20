import { supabase } from "../supabase";

// Helper to fetch the message and check chatroom_id
const fetchMessageChatroomId = async (messageId: string) => {
  const { data, error } = await supabase
    .from("Messages")
    .select("chatroom_id")
    .eq("id", messageId)
    .single();
  if (error) {
    console.error("Error fetching message for attachment:", error);
    return null;
  }
  return data?.chatroom_id;
};

export const attachmentListener = (
  chatroomId: string,
  callback: (attachment: any) => void
) => {
  const channel = supabase
    .channel(`realtime-attachments-${chatroomId}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "Attachments",
      },
      async (payload) => {
        const messageId = payload.new.message_id;
        const msgChatroomId = await fetchMessageChatroomId(messageId);
        if (msgChatroomId === chatroomId) {
          callback(payload.new);
        }
      }
    )
    .subscribe();

  return channel;
};
