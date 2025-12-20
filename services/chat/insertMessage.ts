import { supabase } from "../supabase";

export const insertMessage = async (message: any, chatroomId: string) => {
  const insertObject: any = {
    chatroom_id: chatroomId,
    sender_id: message.user ? message.user._id : null,
    text: message.text,
    system: message.system ? message.system : false,
  };

  const { data, error } = await supabase
    .from("Messages")
    .insert([insertObject])
    .select("*");

  if (error) {
    console.error("Error inserting message:", error);
    return null;
  } else {
    return data[0];
  }
};
