"use client";

import dynamic from "next/dynamic";

export const DynamicPropertyMap = dynamic(
  () => import("@/components/map/LeafletPropertyMap"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[540px] rounded-2xl border border-[#E4E0D2] bg-[#EAE6D7] animate-pulse flex flex-col items-center justify-center text-[#12191B] gap-2">
        <div className="w-8 h-8 rounded-full border-2 border-[#0B4A3A] border-t-transparent animate-spin" />
        <span className="text-xs font-semibold tracking-wider uppercase text-[#4A5558]">
          Loading Daryx OpenStreetMap Clusters...
        </span>
      </div>
    ),
  }
);
