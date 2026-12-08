import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const UGNOT_PER_GNOT = 1_000_000;

export function formatGnot(ugnot: number, decimals = 4): string {
  const gnot = ugnot / UGNOT_PER_GNOT;
  return gnot.toLocaleString("en-US", {
    minimumFractionDigits: gnot % 1 === 0 ? 2 : 2,
    maximumFractionDigits: decimals,
  });
}

export function gnotToUgnot(gnot: number): number {
  return Math.round(gnot * UGNOT_PER_GNOT);
}

export function shortAddr(addr: string): string {
  if (!addr || addr.length < 14) return addr;
  return `${addr.slice(0, 7)}...${addr.slice(-5)}`;
}

export function formatUtcDate(iso: string): string {
  if (!iso || iso.length < 16) return iso;
  return `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`;
}

export function formatUtcTime(iso: string): string {
  if (!iso || iso.length < 19) return iso;
  return `${iso.slice(11, 19)} UTC`;
}
