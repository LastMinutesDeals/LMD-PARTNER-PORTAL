import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import AuthMiddleware from "@/components/AuthMiddleware";
import Script from "next/script";
import { VendorProvider } from "@/contexts/VendorContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Last Minutes Deal Partner Portal",
  description: "Accommodation partner portal",
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="beforeInteractive"
          id="razorpay-script"
        />
        <Script
          src={`https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places`}
          strategy="beforeInteractive"
          id="google-maps-script"
        />
      </head>
      <body className={inter.className} style={{ color: 'black' }} suppressHydrationWarning>
        <AuthProvider>
          <NotificationProvider>
            <VendorProvider>
              <AuthMiddleware>
                {children}
              </AuthMiddleware>
            </VendorProvider>
          </NotificationProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
