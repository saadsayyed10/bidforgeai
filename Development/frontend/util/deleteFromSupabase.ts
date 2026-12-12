// Deletes an image from Supabase storage using its path (the one you get back from uploadImageToSupabase).

import { supabase } from "../lib/supabase";

export const deleteImageFromSupabase = async (path: string): Promise<void> => {
  // no path, nothing to delete — trim so a blank " " doesn't slip through either
  if (!path.trim()) {
    throw new Error("File path is required to delete an image");
  }

  // bucket name comes from the env
  const bucket = process.env.SUPABASE_BUCKET!;

  // remove() takes a list of paths, so wrap the single path in an array
  const { data, error } = await supabase.storage.from(bucket).remove([path]);

  // supabase doesn't throw on failure, it just hands back an error — turn it into a real throw
  if (error) {
    throw new Error(`Delete failed: ${error.message}`);
  }

  // if nothing came back as removed, the file probably wasn't there in the first place
  if (!data || data.length === 0) {
    throw new Error(`No file found at path: ${path}`);
  }
};
