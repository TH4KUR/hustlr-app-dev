import { supabase } from '../supabase';

export interface UploadResult {
  success: boolean;
  url?: string;
  error?: string;
  size: number;
}

export const uploadFile = async (
  uri: string,
  fileName: string,
  storagePath: string,
  bucket: string = 'chat-attachments'
): Promise<UploadResult> => {
  try {
    // Fetch the file from the local URI
    const response = await fetch(uri);
    const arrayBuffer = await response.clone().arrayBuffer();
    const blob = await response.blob();
    
    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(storagePath, arrayBuffer, {
        upsert: true,
        contentType: blob.type,
      });

    if (error) {
      console.error('Upload error:', error);
      return { success: false, error: error.message, size: 0 };
    }

    // Get the public URL
    const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(storagePath);

    return {
      success: true,
      url: publicUrlData?.publicUrl,
      size: blob.size,
    };
  } catch (error) {
    console.error('Upload exception:', error);
    return { success: false, error: 'Failed to upload file', size: 0};
  }
};
