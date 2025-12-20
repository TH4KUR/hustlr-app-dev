import { supabase } from "../supabase";

export interface ChatRoom {
  id: string;
  matchId: string;
  chatroomId: string;
  otherUserName: string;
  otherUserAvatar: string;
  otherUserId: string;
  status: string;
  lastMessage?: string;
  lastMessageTime?: Date;
  unreadCount?: number;
}

export const fetchChatRooms = async (userId: string, userType: "client" | "freelancer"): Promise<ChatRoom[]> => {
  try {
    // Fetch all matches for this user
    const { data: matches, error } = await supabase
      .from("Matches")
      .select(`
        id,
        status,
        chatroom_id,
        client_id,
        student_id,
        clients:client_id(name, profileimage),
        student_profiles:student_id(name, profileimage)
      `)
      .or(
        userType === "client" 
          ? `client_id.eq.${userId}` 
          : `student_id.eq.${userId}`
      )
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching chat rooms:", error);
      return [];
    }

    if (!matches || matches.length === 0) {
      return [];
    }

    // Map matches to ChatRoom format
    const chatRooms: ChatRoom[] = matches.map((match: any) => {
      const isClient = userType === "client";
      const otherUser = isClient ? match.student_profiles : match.clients;
      
      return {
        id: match.id,
        matchId: match.id,
        chatroomId: match.chatroom_id,
        otherUserName: otherUser?.name || "Unknown User",
        otherUserAvatar: otherUser?.profileimage || "",
        otherUserId: isClient ? match.student_id : match.client_id,
        status: match.status,
        lastMessage: undefined, // Can be populated by fetching last message
        lastMessageTime: undefined,
        unreadCount: 0,
      };
    });

    // Fetch last message for each chatroom
    for (const room of chatRooms) {
      const { data: lastMsg } = await supabase
        .from("Messages")
        .select("text, created_at")
        .eq("chatroom_id", room.chatroomId)
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      if (lastMsg) {
        room.lastMessage = lastMsg.text;
        room.lastMessageTime = new Date(lastMsg.created_at);
      }
    }

    return chatRooms;
  } catch (error) {
    console.error("Error in fetchChatRooms:", error);
    return [];
  }
};
