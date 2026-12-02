import type { Metadata } from "next";
import { ThemeProvider } from "@/components/theme-provider";\nimport { SavedEventsProvider } from "@/components/saved-events-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "La Plaza — Every gathering, an experience.",
  description: "Discover, create and experience remarkable in-person, virtual and hybrid events."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="canvas">
      <body>
        <ThemeProvider><SavedEventsProvider>{children}</SavedEventsProvider></ThemeProvider>
      </body>
    </html>
  );
}
