import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";
import { ClinicDataProvider } from "@/lib/clinic-store";

export const metadata: Metadata = {
  title: "DentFlow Clinic | BrightSmile Dental Care",
  description:
    "Dental clinic management demo by Gen-Z Neural-X for BrightSmile Dental Care.",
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
          <ClinicDataProvider>{children}</ClinicDataProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
