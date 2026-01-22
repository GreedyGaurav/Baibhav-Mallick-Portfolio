import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { secret } = await req.json();

    if (!secret) {
      return NextResponse.json({ valid: false, error: "Secret is required" }, { status: 400 });
    }

    if (secret === process.env.UPLOAD_SECRET) {
      return NextResponse.json({ valid: true });
    }

    return NextResponse.json({ valid: false }, { status: 401 });
  } catch (error) {
    console.error("Verify secret error:", error);
    return NextResponse.json({ valid: false, error: "Invalid request" }, { status: 400 });
  }
}
