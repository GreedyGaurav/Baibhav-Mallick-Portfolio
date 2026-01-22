import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/app/lib/supabase-server";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Get secret from request headers or body
    const authHeader = req.headers.get("authorization");
    const secret = authHeader?.replace("Bearer ", "") || "";

    // 🔐 Secret check
    if (secret !== process.env.UPLOAD_SECRET) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: "Artwork ID is required" }, { status: 400 });
    }

    console.log("Attempting to delete artwork:", id);

    // First, get the artwork to find the file path
    const { data: artwork, error: fetchError } = await supabaseAdmin
      .from("artworks")
      .select("file_path")
      .eq("id", id)
      .single();

    if (fetchError) {
      console.error("Fetch error:", fetchError);
      return NextResponse.json({ error: `Artwork not found: ${fetchError.message}` }, { status: 404 });
    }

    if (!artwork) {
      return NextResponse.json({ error: "Artwork not found" }, { status: 404 });
    }

    console.log("Found artwork, file_path:", artwork.file_path);

    // Delete file from storage first
    if (artwork.file_path) {
      const { error: storageError } = await supabaseAdmin.storage
        .from("artworks")
        .remove([artwork.file_path]);

      if (storageError) {
        console.error("Storage delete error:", storageError);
        // Continue with database deletion even if storage deletion fails
      } else {
        console.log("Storage file deleted successfully");
      }
    }

    // Delete from database using admin client (bypasses RLS)
    const { error: dbError, data: deleteData } = await supabaseAdmin
      .from("artworks")
      .delete()
      .eq("id", id)
      .select();

    if (dbError) {
      console.error("Database delete error:", dbError);
      return NextResponse.json(
        { error: `Failed to delete artwork from database: ${dbError.message}`, code: dbError.code },
        { status: 500 }
      );
    }

    console.log("Database record deleted successfully:", deleteData);

    return NextResponse.json({ 
      success: true, 
      message: "Artwork deleted successfully",
      deleted: deleteData 
    });
  } catch (error: any) {
    console.error("Delete error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete artwork", details: error.toString() },
      { status: 500 }
    );
  }
}
