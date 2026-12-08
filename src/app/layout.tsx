import type { Metadata, Viewport } from "next";
import "@fontsource-variable/montserrat";
import "./globals.css";

export const metadata: Metadata = {
  title: "ScriptureIQ",
  description: "A companion for the One Story That Leads to Jesus reading plan.",
  appleWebApp: { capable: true, title: "ScriptureIQ", statusBarStyle: "default" },
  icons: { icon: "/icons/icon.svg", apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#1f3a5f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="siq-launch" aria-hidden="true">
          <div className="siq-launch-inner">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/icon.svg" alt="" width={64} height={64} />
            <div className="siq-launch-word">Scripture<span>IQ</span></div>
            <p>Know Him More</p>
          </div>
        </div>
        {children}
      </body>
    </html>
  );
}
