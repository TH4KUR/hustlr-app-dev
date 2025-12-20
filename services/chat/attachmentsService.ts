import { supabase } from "../supabase";

// Fetch attachments for a list of message IDs, returns a map: { [message_id]: Attachment[] }
export const fetchAttachmentsForMessages = async (messageIds: (string | number)[]) => {
  if (!messageIds || messageIds.length === 0) return {};
  const { data, error } = await supabase
    .from("Attachments")
    .select("*")
    .in("message_id", messageIds);

  if (error) {
    console.error("Error fetching attachments:", error);
    return {};
  }

  // Group by message_id
  const map: Record<string, any[]> = {};
  (data || []).forEach((att) => {
    if (!map[att.message_id]) map[att.message_id] = [];
    map[att.message_id].push({
      id: att.id,
      url: att.url,
      name: att.name,
      size: att.size,
      type: att.type,
      metadata: att.metadata,
      createdAt: att.created_at,
    });
  });
  return map;
};

// Insert a new attachment record
export const insertAttachment = async (attachment: {
  url: string;
  name?: string;
  size?: number;
  type: string;
  message_id: string;
  metadata?: any;
}) => {
  const { data, error } = await supabase
    .from("Attachments")
    .insert([
      {
        url: attachment.url,
        name: attachment.name,
        size: attachment.size,
        type: attachment.type,
        message_id: attachment.message_id,
        metadata: attachment.metadata || {},
      },
    ])
    .select()
    .single();

  if (error) {
    console.error("Error inserting attachment:", error);
    return null;
  }
  return data;
};
