import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Milestone, client delivery portal",
  description:
    "A client delivery portal for freelancers and small agencies. Projects, approvals, comments and payment gated final files in one place.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
