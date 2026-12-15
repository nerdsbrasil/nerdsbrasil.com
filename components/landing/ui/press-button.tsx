"use client";

import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { playTap } from "@/lib/snd";
import styles from "./press-button.module.css";

type PressButtonProps = {
  href: string;
  children: ReactNode;
  size?: "sm" | "md";
  external?: boolean;
  className?: string;
  /** Rótulo do cursor com mola sobre o botão (Etapa 5). */
  cursor?: string;
};

export function PressButton({
  href,
  children,
  size = "md",
  external = false,
  className,
  cursor,
}: PressButtonProps) {
  return (
    <a
      className={[styles.button, styles[size], className].filter(Boolean).join(" ")}
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      data-cursor={cursor}
      onPointerDown={() => playTap()}
    >
      {children}
      <ArrowUpRight className={styles.icon} strokeWidth={2.6} aria-hidden="true" />
    </a>
  );
}
