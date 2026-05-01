import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tiandaren",
  description: "个人内容展示网站编辑器",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
