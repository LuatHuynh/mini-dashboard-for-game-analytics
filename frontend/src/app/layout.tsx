import type { Metadata } from "next";
import "./globals.css";
import MuiProvider from "@/components/MuiProvider";

export const metadata: Metadata = {
  title: "Game Analytics Dashboard",
  description: "Real-time game analytics dashboard",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="mdl-js">
      <body>
        <MuiProvider>{children}</MuiProvider>
      </body>
    </html>
  );
}
