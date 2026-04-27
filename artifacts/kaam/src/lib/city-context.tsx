import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useListCities } from "@workspace/api-client-react";

const STORAGE_KEY = "kaam.city.slug";

interface CityContextValue {
  citySlug: string | null;
  setCitySlug: (slug: string | null) => void;
  pickerOpen: boolean;
  openPicker: () => void;
  closePicker: () => void;
}

const CityContext = createContext<CityContextValue | null>(null);

export function CityProvider({ children }: { children: React.ReactNode }) {
  const [citySlug, setCitySlugState] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(STORAGE_KEY);
  });
  const [pickerOpen, setPickerOpen] = useState(false);

  const setCitySlug = useCallback((slug: string | null) => {
    setCitySlugState(slug);
    if (typeof window !== "undefined") {
      if (slug) {
        window.localStorage.setItem(STORAGE_KEY, slug);
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  const openPicker = useCallback(() => setPickerOpen(true), []);
  const closePicker = useCallback(() => setPickerOpen(false), []);

  // Open the picker automatically the first time the user visits and no city is set.
  useEffect(() => {
    if (!citySlug) {
      setPickerOpen(true);
    }
    // Only run on first mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo(
    () => ({ citySlug, setCitySlug, pickerOpen, openPicker, closePicker }),
    [citySlug, setCitySlug, pickerOpen, openPicker, closePicker]
  );

  return <CityContext.Provider value={value}>{children}</CityContext.Provider>;
}

export function useCity(): CityContextValue {
  const ctx = useContext(CityContext);
  if (!ctx) throw new Error("useCity must be used inside CityProvider");
  return ctx;
}

export function useCurrentCity() {
  const { citySlug } = useCity();
  const { data: cities } = useListCities();
  const city = useMemo(
    () => cities?.find((c) => c.slug === citySlug) ?? null,
    [cities, citySlug]
  );
  return { city, cities: cities ?? [] };
}

// Haversine distance in kilometres
export function distanceKm(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number }
): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}
