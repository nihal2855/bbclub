import { Manrope, Noto_Serif_Bengali } from "next/font/google";
import "./globals.css";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import NextTopLoader from "nextjs-toploader";
import SiteChrome from "@/components/SiteChrome";
import { AuthProvider } from "@/context/AuthContext";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const notoSerifBengali = Noto_Serif_Bengali({
  subsets: ["bengali"],
  variable: "--font-noto-serif-bengali",
  display: "swap",
});

const SITE_NAME = "BUFT Business Club";
const SITE_DESCRIPTION =
  "BUFT Business Club (BBC) is a student-led professional development organization at BGMEA University of Fashion & Technology, established on 20 April 2015. Developing Leaders. Inspiring Innovation. Creating Opportunities.";

const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

const siteUrl = rawSiteUrl.startsWith("http")
  ? rawSiteUrl
  : `https://${rawSiteUrl}`;

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "BUFT Business Club",
    "BGMEA University of Fashion & Technology",
    "BUFT",
    "Student Club",
    "BUFT Business Club Bangladesh",
  ],
  icons: {
    icon: "/Main_Logo.png",
    shortcut: "/Main_Logo.png",
    apple: "/Main_Logo.png",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/Main_Logo.png",
        alt: "BUFT Business Club Logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: ["/Main_Logo.png"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${manrope.variable} ${notoSerifBengali.variable} min-h-full flex flex-col`}
    >
      <body className="font-sans antialiased min-h-full flex flex-col">
        <NextTopLoader color="#0d4a85" showSpinner={false} />
        <AuthProvider>
          <SiteChrome navbar={<Navbar />} footer={<Footer />}>
            {children}
          </SiteChrome>
        </AuthProvider>
      </body>
    </html>
  );
}
