import { IMessage } from "react-native-gifted-chat";
import { supabase } from "../supabase";

export const fetchMessages = async ({
  chatroomId,
  userId,
  avatarURL,
  pageSize = 30,
  before = null,
  after = null,
}: {
  chatroomId: string;
  userId: string;
  avatarURL: string;
  pageSize?: number;
  before?: string | null;
  after?: string | null;
}): Promise<{ messages: IMessage[]; hasMore: boolean }> => {
  try {
    let query = supabase
      .from("Messages")
      .select("*")
      .eq("chatroom_id", chatroomId)
      .order("created_at", { ascending: false })
      .limit(pageSize);

    if (before) {
      query = query.lt("created_at", before); // for pagination
    }
    if (after) {
      query = query.gt("created_at", after); 
    }
    const { data, error } = await query;

    if (error) {
      console.error("Error fetching messages:", error);
      return { messages: [], hasMore: false };
    }

    if (!data || data.length === 0) {
      return { messages: [], hasMore: false };
    }

    const formatted = data.map((msg) => ({
      _id: msg.id,
      text: msg.text || "",
      createdAt: new Date(msg.created_at),
      user: {
        _id: msg.sender_id,
        avatar: msg.sender_id !== userId ? avatarURL : undefined,
      },
      system: msg.system || false,
      attachments: [],
    }));

    return { messages: formatted, hasMore: data.length === pageSize };
  } catch (err) {
    console.error("Fetch messages exception:", err);
    return { messages: [], hasMore: false };
  }
};
