import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";
import { CommerceDataProvider } from "@/lib/commerce-store";

export const metadata: Metadata = {
  title: "DentFlow Commerce | DentalPro Supplies",
  description:
    "Dental products shop and wholesale demo by Gen-Z Neural-X for DentalPro Supplies.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        <ToastProvider>
          <CommerceDataProvider>{children}</CommerceDataProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
