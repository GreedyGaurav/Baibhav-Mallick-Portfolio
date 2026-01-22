import { NextResponse } from "next/server";
import { supabase } from "@/app/lib/supabase";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const secret = formData.get("secret");
    const file = formData.get("file") as File;
    const title = formData.get("title") as string;

    // 🔐 Secret check
    if (secret !== process.env.UPLOAD_SECRET) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!file || !title) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "File must be an image" }, { status: 400 });
    }

    // Validate file size (max 5MB for free tier)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return NextResponse.json({ error: "File size must be less than 5MB" }, { status: 400 });
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Sanitize filename
    const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const filePath = `artworks/${Date.now()}-${sanitizedFileName}`;

    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("artworks")
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      return NextResponse.json(
        { error: `Upload failed: ${uploadError.message}` },
        { status: 500 }
      );
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from("artworks")
      .getPublicUrl(filePath);

    const imageUrl = urlData.publicUrl;

    // Save metadata to Supabase database
    const { error: dbError } = await supabase
      .from("artworks")
      .insert({
        title,
        image_url: imageUrl,
        file_path: filePath,
      });

    if (dbError) {
      console.error("Database error:", dbError);
      // Try to delete the uploaded file if database insert fails
      await supabase.storage.from("artworks").remove([filePath]);
      return NextResponse.json(
        { error: `Failed to save artwork: ${dbError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, imageUrl });
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: error.message || "Upload failed" },
      { status: 500 }
    );
  }
}
