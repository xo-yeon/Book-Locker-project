import type { Metadata } from "next";
import AuthProvider from "@/components/AuthProvider";
import NavBar from "@/components/NavBar";
import { getSessionUser } from "@/lib/auth/session";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "북 라커",
  description: "책을 찾고, 담고, 읽는 곳",
  icons: { icon: "/img/favicon.png" },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  return (
    <html lang="ko" className={fontVariables}>
      <body>
        <AuthProvider user={user}>
          <NavBar />
          <main>{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
