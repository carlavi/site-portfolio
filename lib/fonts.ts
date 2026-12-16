import { Caveat, DM_Sans, Geist_Mono, Inter } from "next/font/google";

// Scoped to the YaloCode chat gallery widgets — the rest of the site uses
// Satoshi, but these widgets are meant to read as Yalo's own product.
export const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

// PIPA, the demo brand in the Chat SDK showcase.
export const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });

// Scoped to the YaloCode Agent Builder diagram (technical, file-system feel).
export const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

// Handwriting for the "photo of a shopping list" in the Chat SDK showcase.
export const caveat = Caveat({ subsets: ["latin"], variable: "--font-caveat", weight: ["500", "600"] });
