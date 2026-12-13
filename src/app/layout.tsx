import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "WhatsThisGit - 깃헙 저장소 1초 핵심 요약기",
  description: "복잡한 깃헙 저장소를 단 1초 만에 분석하여 무엇을 하는 프로젝트인지, 왜 필요한지, 기술 스택과 사용법을 명확하게 요약해드립니다.",
  keywords: ["GitHub", "Git 요약", "오픈소스 분석", "WhatsThisGit", "개발자 도구"],
  authors: [{ name: "krazyeom" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased selection:bg-emerald-500/25 selection:text-emerald-200`}
      >
        {children}
      </body>
    </html>
  );
}
