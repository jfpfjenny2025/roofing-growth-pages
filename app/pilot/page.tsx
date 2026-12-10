import type { Metadata } from "next";
import { PilotDemo } from "./pilot-demo";

export const metadata: Metadata = {
  title: "Roofing Growth | Pilot demonstration",
  description: "A bilingual sample of a roofing website and lead management workflow.",
  robots: { index: false, follow: false },
};

export default function PilotPage() {
  return <PilotDemo />;
}
