import React from "react";
import type { Metadata } from "next";
import { ProWorkspacePortal } from "@/components/pro/ProWorkspacePortal";
import {
  fetchAllPropertiesForCrm,
  fetchCompounds,
  fetchCrmLeads,
} from "@/lib/data/queries";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "DARYX Professional Workspace",
  robots: { index: false, follow: false },
};

export default async function ProDashboardPage() {
  const [properties, leads, compounds] = await Promise.all([
    fetchAllPropertiesForCrm(),
    fetchCrmLeads(),
    fetchCompounds(),
  ]);

  return (
    <ProWorkspacePortal
      initialProperties={properties}
      initialLeads={leads}
      compounds={compounds}
    />
  );
}
