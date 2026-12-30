import type { Metadata } from "next";
import NavBar from "@/components/NavBar";
import "./globals.css";

export const metadata: Metadata = {
  title: "북 라커",
  description: "책을 찾고, 담고, 읽는 곳",
  icons: { icon: "/img/favicon.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <NavBar />
        <div className="contents">
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
