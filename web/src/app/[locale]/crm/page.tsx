import React from "react";
import type { Metadata } from "next";
import { BrokerCrmWorkspace } from "@/components/crm/BrokerCrmWorkspace";
import {
  fetchAgencies,
  fetchAllPropertiesForCrm,
  fetchCrmLeads,
  fetchPropertyReports,
} from "@/lib/data/queries";
import type { Locale } from "@/lib/types/database";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "AqarLink Pro CRM, Moderation & Realtime Leads Pipeline",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function BrokerCrmPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "ar" ? "ar" : "en";

  const [properties, leads, reports, agencies] = await Promise.all([
    fetchAllPropertiesForCrm(),
    fetchCrmLeads(),
    fetchPropertyReports(),
    fetchAgencies(),
  ]);

  return (
    <BrokerCrmWorkspace
      locale={locale}
      initialProperties={properties}
      initialLeads={leads}
      initialReports={reports}
      agencies={agencies}
    />
  );
}
