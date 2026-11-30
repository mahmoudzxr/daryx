import React from "react";
import type { Metadata } from "next";
import { OpsConsolePortal } from "@/components/ops/OpsConsolePortal";
import { fetchPropertyReports } from "@/lib/data/queries";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "DARYX Internal Operations Console",
  robots: { index: false, follow: false },
};

export default async function OpsPage() {
  const reports = await fetchPropertyReports();
  return <OpsConsolePortal initialReports={reports} />;
}
