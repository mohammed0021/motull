import type { Metadata } from "next";
import Image from "next/image";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { Sidebar } from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "Motul - سیستەمی بەڕێوەبردنی خزمەتگوزاری رۆن",
  description:
    "سیستەمی بەڕێوەبردنی خزمەتگوزاری رۆن - Motul Oil Service Management"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ckb" dir="rtl">
      <body className="antialiased">
        <div className="flex h-screen overflow-hidden">
          <Sidebar />
          <main className="flex-1 overflow-y-auto bg-gray-50">
            {/* Header */}
            <header className="bg-motul-red text-white px-6 py-3 flex items-center justify-between shadow-md no-print">
              <div className="flex items-center gap-3">
                <Image
                  src="/download.jpg"
                  alt="MOTUL"
                  width={140}
                  height={38}
                  className="h-9 w-auto"
                  priority
                />
                <span className="text-sm opacity-90">
                  سیستەمی بەڕێوەبردنی خزمەتگوزاری رۆن
                </span>
              </div>
            </header>
            {/* Content */}
            <div className="p-6">{children}</div>
          </main>
        </div>
        <Toaster position="top-left" richColors />
      </body>
    </html>
  );
}
