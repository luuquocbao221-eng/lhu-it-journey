import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LHU IT Journey (2026–2030) | Lộ trình 4 năm & Nhật ký Kỷ niệm",
  description:
    "Không gian cá nhân theo dõi lộ trình 4 năm ngành CNTT ĐH Lạc Hồng, KPI học tập (GPA, IELTS 7.0, HSK 3), dự án Web/App và lưu giữ ảnh, video, cảm xúc.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
