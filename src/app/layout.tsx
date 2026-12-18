import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: {
    default: "Milestone — Client delivery portal",
    template: "%s · Milestone",
  },
  description:
    "Milestones, Kanban tasks, client sign-offs, and payment-gated final zips in one portal for freelancers and small studios.",
  applicationName: "Milestone",
  openGraph: {
    title: "Milestone — Client delivery portal",
    description:
      "Milestones, Kanban tasks, client sign-offs, and payment-gated final zips in one portal.",
    type: "website",
    siteName: "Milestone",
  },
  twitter: {
    card: "summary_large_image",
    title: "Milestone — Client delivery portal",
    description:
      "Milestones, Kanban tasks, client sign-offs, and payment-gated final zips in one portal.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body>{children}</body>
    </html>
  );
}
