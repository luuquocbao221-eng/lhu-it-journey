import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { isOwnerAuthenticated } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50MB

export async function POST(req: NextRequest) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json({ error: "Vui lòng đăng nhập để tải tệp lên." }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Không tìm thấy tệp tải lên." }, { status: 400 });
  }

  const isImage = file.type.startsWith("image/");
  const isVideo = file.type.startsWith("video/");
  if (!isImage && !isVideo) {
    return NextResponse.json(
      { error: "Chỉ hỗ trợ định dạng ảnh (JPG, PNG, WebP) hoặc video ngắn (MP4, WebM)." },
      { status: 400 }
    );
  }

  const limit = isImage ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
  if (file.size > limit) {
    return NextResponse.json(
      {
        error: isImage
          ? "Ảnh vượt quá 10MB."
          : "Video ngắn vượt quá 50MB. Với video dài hơn, hãy nhúng link YouTube hoặc Google Drive!",
      },
      { status: 400 }
    );
  }

  const safeExt = path.extname(file.name).replace(/[^a-zA-Z0-9.]/g, "") || (isImage ? ".jpg" : ".mp4");
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${safeExt}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase.storage
        .from("memories")
        .upload(filename, buffer, { contentType: file.type, upsert: false });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      const { data } = supabase.storage.from("memories").getPublicUrl(filename);
      return NextResponse.json({
        url: data.publicUrl,
        type: isImage ? "image" : "video",
      });
    }
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, filename), buffer);

  return NextResponse.json({
    url: `/uploads/${filename}`,
    type: isImage ? "image" : "video",
  });
}
