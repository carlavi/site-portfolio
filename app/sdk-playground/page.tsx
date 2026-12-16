import type { Metadata } from "next";
import { dmSans, geistMono, inter } from "@/lib/fonts";
import { SdkShowcase } from "@/components/sdk/showcase";

// Hidden playground — not linked from nav. Recreates Yalo's Chat SDK UI so
// Carla can visualize every component while writing the case study.
export const metadata: Metadata = {
  title: "Chat SDK showcase",
  robots: { index: false, follow: false },
};

export default function SdkPlaygroundPage() {
  return (
    <div className={`${inter.variable} ${dmSans.variable} ${geistMono.variable} min-h-screen bg-white text-neutral-900`}>
      {/* The SDK renders its icons with Material Symbols Outlined, loaded by the host page */}
      <link
        rel="stylesheet"
        precedence="default"
        href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block"
      />
      <SdkShowcase />
    </div>
  );
}
