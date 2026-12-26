import PerformanceMeasurement from "../components/performance-measurement";
import EnvironmentBanner from "../components/environment-banner";
import ReaderPreferences from "../components/reader-preferences";
import ArchiveAssistant from "../components/archive-assistant";
import type { Metadata } from "next";
import "./globals.css";
import "./phase3.css";
import "./article-archive.css";
import "./mobile-accessibility.css";
import "./archive-assistant.css";
import "./phase2.css";
import "./phase4.css";
import "./phase5.css";
import "./phase6.css";
import "./phase7.css";
import "./phase8.css";
import "./phase9.css";
import "./phase10.css";
import "./phase11.css";
import "./home.css";
import "./phase12.css";
import "./sections.css";
import "./phase13.css";
import "./navigation.css";
import "./phase14.css";
import {ReaderNav} from "../components/reader-nav";
export const metadata: Metadata = {
  manifest:"/reader.webmanifest", metadataBase: new URL("https://zeauddinahmed.com"), title: "জিয়ার দৃষ্টিতে — সমাজ, সময় ও মানুষের কথা", description: "জিয়াউদ্দীন আহমেদের প্রকাশিত বাংলা কলাম ও প্রবন্ধের যাচাইকৃত ডিজিটাল আর্কাইভ।", alternates: { canonical: "/", types: { "application/rss+xml": "/feed.xml" } }, openGraph: { type: "website", siteName: "জিয়ার দৃষ্টিতে", locale: "bn_BD", title: "জিয়ার দৃষ্টিতে — সমাজ, সময় ও মানুষের কথা", description: "জিয়াউদ্দীন আহমেদের প্রকাশিত বাংলা কলাম ও প্রবন্ধের যাচাইকৃত ডিজিটাল আর্কাইভ।", url: "/" }, twitter: { card: "summary", title: "জিয়ার দৃষ্টিতে — সমাজ, সময় ও মানুষের কথা", description: "জিয়াউদ্দীন আহমেদের প্রকাশিত বাংলা কলাম ও প্রবন্ধের যাচাইকৃত ডিজিটাল আর্কাইভ।" }, icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="bn" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:"try{const s=JSON.parse(localStorage.getItem('zea-reader-v1')||'null');if(s){document.documentElement.dataset.readerTheme=s.theme==='night'?'night':s.theme==='sepia'?'sepia':'paper';if([18,20,22].includes(s.size))document.documentElement.style.setProperty('--reader-size',s.size+'px');}}catch{}"}} /></head><body><EnvironmentBanner /><PerformanceMeasurement /><ReaderPreferences controls={false} /><a className="skip-link" href="#main-content">মূল লেখায় যান</a>{children}<ReaderNav/><ArchiveAssistant /></body></html>; }
