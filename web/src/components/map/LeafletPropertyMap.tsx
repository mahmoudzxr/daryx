"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { formatCompactEGP } from "@/lib/i18n/dictionaries";
import type { Locale, PropertyWithRelations } from "@/lib/types/database";

interface LeafletPropertyMapProps {
  properties: PropertyWithRelations[];
  locale: Locale;
  selectedId?: string | null;
  onSelectProperty?: (property: PropertyWithRelations) => void;
  heightClass?: string;
}

export default function LeafletPropertyMap({
  properties,
  locale,
  selectedId,
  onSelectProperty,
  heightClass = "h-[540px]",
}: LeafletPropertyMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter: [number, number] =
      properties.length > 0
        ? [properties[0].lat, properties[0].lng]
        : [30.0444, 31.2357];

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: properties.length === 1 ? 14 : 10,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    const markersGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = markersGroup;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const markersGroup = markersLayerRef.current;
    if (!map || !markersGroup) return;

    markersGroup.clearLayers();

    if (properties.length === 0) return;

    const bounds: [number, number][] = [];

    properties.forEach((prop) => {
      const isSelected = selectedId === prop.id;
      const priceLabel = formatCompactEGP(prop.price_egp, locale);
      const title = locale === "ar" ? prop.title_ar : prop.title_en;
      const city = locale === "ar" ? prop.city_ar : prop.city;

      const icon = L.divIcon({
        className: "custom-daryx-pin-wrapper",
        html: `<div class="daryx-map-pin ${
          isSelected || prop.is_featured ? "daryx-map-pin-active" : ""
        }">
          <span style="color:#C59F53;">●</span>
          <span>${priceLabel}</span>
        </div>`,
        iconSize: [110, 32],
        iconAnchor: [55, 16],
      });

      const marker = L.marker([prop.lat, prop.lng], { icon });

      marker.bindPopup(
        `<div style="font-family:inherit;min-width:210px;padding:2px;">
          <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#0B4A3A;margin-bottom:3px;">
            ${city} • ${prop.area_sqm} m²
          </div>
          <div style="font-size:13px;font-weight:700;color:#0C0E10;margin-bottom:4px;">
            ${title}
          </div>
          <div style="font-size:14px;font-weight:800;color:#0B4A3A;margin-bottom:8px;">
            ${priceLabel}
          </div>
          <a href="/${locale}/properties/${prop.slug}" style="display:inline-block;background:#12191B;color:#FFFFFF;font-size:11px;font-weight:600;padding:5px 10px;border-radius:6px;text-decoration:none;">
            ${locale === "ar" ? "استعراض الوحدة ←" : "Inspect Residence →"}
          </a>
        </div>`
      );

      marker.on("click", () => {
        if (onSelectProperty) onSelectProperty(prop);
      });

      marker.addTo(markersGroup);
      bounds.push([prop.lat, prop.lng]);
    });

    if (properties.length === 1) {
      map.setView([properties[0].lat, properties[0].lng], 14);
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [42, 42], maxZoom: 12 });
    }
  }, [properties, locale, selectedId, onSelectProperty]);

  return (
    <div className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-[#E4E0D2] shadow-sm bg-[#EAE6D7]`}>
      <div ref={containerRef} className="w-full h-full z-10" />
      <div className="absolute top-3 start-3 z-[400] px-3 py-1.5 rounded-full bg-[#12191B]/90 backdrop-blur-md text-white text-xs font-semibold border border-[#C59F53]/40 flex items-center gap-2 pointer-events-none">
        <span className="w-2 h-2 rounded-full bg-[#C59F53] animate-pulse" />
        <span>
          {locale === "ar"
            ? `${properties.length} موقع عقاري موثق على الخريطة`
            : `${properties.length} Verified Coordinates Active`}
        </span>
      </div>
    </div>
  );
}
