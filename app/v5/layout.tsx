import type { Metadata } from "next";
import { Newsreader } from "next/font/google";
import localFont from "next/font/local";
import { THEME_BOOT_SCRIPT } from "@/components/landing/theme-boot";
import { INTRO_BOOT_SCRIPT } from "@/components/landing/intro/sticker-bomb.config";
import "./tokens.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["italic"],
  axes: ["opsz"],
  variable: "--font-newsreader",
});

const intern = localFont({
  src: "../fonts/Intern-Variable.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-intern",
});

export const metadata: Metadata = {
  title: "Nerds Brasil — Construa coisas estranhas",
  description:
    "Um clube brasileiro para quem gosta de transformar ideias questionáveis em projetos reais.",
};

export default function V5Layout({ children }: { children: React.ReactNode }) {
  return (
    <div
      data-nb=""
      data-theme="light"
      className={`${newsreader.variable} ${intern.variable} flex min-h-full flex-1 flex-col`}
      suppressHydrationWarning
    >
      <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      {INTRO_BOOT_SCRIPT ? <script dangerouslySetInnerHTML={{ __html: INTRO_BOOT_SCRIPT }} /> : null}
      {children}
    </div>
  );
}
