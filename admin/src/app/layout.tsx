import type { Metadata } from "next";
import { Lora } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/ThemeProvider";

const lora = Lora({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  variable: "--font-lora",
});

export const metadata: Metadata = {
  title: "Admin Dashboard - Công Nhân Pháp Lý",
  description: "Công Nhân Pháp Lý Administration",
  icons: {
    icon: "/icon.svg?v=4",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning className={lora.variable}>
      <body className="antialiased min-h-screen bg-[#f8fafc] dark:bg-[#080e15] text-[#0f172a] dark:text-[#e2e8f0] transition-colors duration-300 ease-in-out">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
        >
          {children}
          <Toaster position="top-right" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
