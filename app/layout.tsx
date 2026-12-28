import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import AuthProvider from "@/components/AuthProvider";
import "./globals.css";

const kr = Noto_Sans_KR({ weight: ["400", "700", "900"], subsets: ["latin"], variable: "--font-kr" });

export const metadata: Metadata = {
  title: "서울필름뷰",
  description: "서울 영화관의 좌석별 시야 후기를 모아 보는 곳",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={kr.variable}>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
