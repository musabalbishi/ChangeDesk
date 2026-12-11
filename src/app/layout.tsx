import Sidebar from "@/components/shared/Sidebar";
import "./globals.css";
import type { Metadata } from "next";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/footer";
export const metadata: Metadata = {
  title: "Change Desk",
  description: "Personal change request tracker",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Header />
        <Sidebar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
