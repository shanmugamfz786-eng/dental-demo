import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";
import { ClinicDataProvider } from "@/lib/clinic-store";
import { CommerceDataProvider } from "@/lib/commerce-store";

export const metadata: Metadata = {
  title: "Gen-Z Neural-X | DentFlow Dental Demo Suite",
  description:
    "Interactive dental clinic management and B2B dental wholesale demos by Gen-Z Neural-X.",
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
          <ClinicDataProvider>
            <CommerceDataProvider>{children}</CommerceDataProvider>
          </ClinicDataProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
