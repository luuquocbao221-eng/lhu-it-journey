import { MediaType } from "@/types/journey";

export function parseEmbedUrl(rawUrl: string): { type: MediaType; embedUrl: string } | null {
  const url = rawUrl.trim();
  if (!url) return null;

  // YouTube formats: watch?v=, youtu.be/, shorts/, embed/
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch) {
    return {
      type: "youtube",
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}`,
    };
  }

  // Google Drive formats: /file/d/<id>/view or ?id=<id>
  const gdMatch =
    url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/) ||
    url.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);
  if (gdMatch) {
    return {
      type: "gdrive",
      embedUrl: `https://drive.google.com/file/d/${gdMatch[1]}/preview`,
    };
  }

  // Direct video URL
  if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url)) {
    return { type: "video", embedUrl: url };
  }

  // Direct image URL fallback
  if (/^https?:\/\//i.test(url) || url.startsWith("/")) {
    return { type: "image", embedUrl: url };
  }

  return null;
}

export function getDaysRemaining(targetDate: string): number {
  const now = new Date();
  const target = new Date(targetDate + "T00:00:00");
  const diffMs = target.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function formatVnDate(dateStr: string): string {
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}
