import type { Metadata, Viewport } from "next";
import "@ai-gurukul/design-system/globals.css";

export const metadata: Metadata = {
  title: { default: "AI Gurukul", template: "%s · AI Gurukul" },
  description: "AI-enabled LMS, school ERP and course marketplace by Kwark Technologies",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#3730A3" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
