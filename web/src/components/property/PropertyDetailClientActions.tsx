"use client";

import React, { useState } from "react";
import { InvestmentYieldCalculator } from "@/components/property/InvestmentYieldCalculator";
import { ValuationAndPriceHistory } from "@/components/property/ValuationAndPriceHistory";
import { ReportListingModal } from "@/components/property/ReportListingModal";
import type { Locale, PropertyWithRelations } from "@/lib/types/database";

interface PropertyDetailClientActionsProps {
  property: PropertyWithRelations;
  allProperties: PropertyWithRelations[];
  locale: Locale;
}

export function PropertyDetailClientActions({
  property,
  allProperties,
  locale,
}: PropertyDetailClientActionsProps) {
  const [isReportOpen, setIsReportOpen] = useState(false);
  const title = locale === "ar" ? property.title_ar : property.title_en;

  return (
    <div className="space-y-8">
      <ValuationAndPriceHistory
        property={property}
        allProperties={allProperties}
        locale={locale}
        onOpenReportModal={() => setIsReportOpen(true)}
      />

      {property.listing_type === "sale" && (
        <InvestmentYieldCalculator
          priceEgp={property.price_egp}
          locale={locale}
        />
      )}

      <ReportListingModal
        propertyId={property.id}
        propertyTitle={title}
        locale={locale}
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
      />
    </div>
  );
}
