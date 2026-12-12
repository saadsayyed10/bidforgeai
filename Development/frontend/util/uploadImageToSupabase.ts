import { supabase } from "../lib/supabase";

// What you get back after a successful upload:
// path = where the file lives in the bucket (handy if you ever want to delete/move it later)
// url  = ready to stick in an <img> or save to the database
export interface UploadedImageResult {
  path: string;
  url: string;
}

// Uploads an image to Supabase and gives you back where it landed + its public link.
export const uploadImageToSupabase = async (
  file: File,
  folder: string,
): Promise<UploadedImageResult> => {
  // quick sanity check so random files don't end up in storage
  if (!file.type.startsWith("image/")) {
    throw new Error("Selected file must be an image");
  }

  // keep the original extension, but make up a new name with a random UUID
  // so two uploads can never clash/overwrite each other
  const extension = file.name.split(".").pop()?.toLowerCase() || "bin";
  const fileName = `${crypto.randomUUID()}.${extension}`;
  // `folder` is just a prefix like "avatars" — leave it empty to dump the file at the root
  const filePath = folder ? `${folder}/${fileName}` : fileName;

  // bucket name comes from the env
  const bucket = process.env.SUPABASE_BUCKET!;

  // off it goes
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, {
      cacheControl: "3600", // let browsers cache it for an hour
      contentType: file.type, // serve it back with the right image type
      upsert: false, // never overwrite an existing file
    });

  // supabase doesn't throw on failure, it just hands back an error — turn it into a real throw
  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  // build the public link (just string-building, no network call — and the bucket needs to be public for it to work)
  const { data: publicUrlData } = supabase.storage
    .from(bucket)
    .getPublicUrl(data.path);

  return {
    path: data.path,
    url: publicUrlData.publicUrl,
  };
};
