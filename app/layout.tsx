import type { Metadata } from "next";
import { Dancing_Script } from "next/font/google";
import "./tokens.css";
import "./studio.css";
const brandFont = Dancing_Script({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-brand",
});
export const metadata: Metadata = {
  title: "GenPrimer",
  description: "A hands-on studio for understanding and building AI.",
};
const themeScript = `(function(){try{var t=localStorage.getItem('genai-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}})()`;
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={brandFont.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
