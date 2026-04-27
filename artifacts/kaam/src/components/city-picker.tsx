import React, { useEffect, useState } from "react";
import { useListCities } from "@workspace/api-client-react";
import { useCity, distanceKm } from "@/lib/city-context";
import { Crosshair, Loader2, MapPin, X, Check } from "lucide-react";

export function CityPicker() {
  const { citySlug, setCitySlug, pickerOpen, closePicker } = useCity();
  const { data: cities, isLoading } = useListCities();
  const [detecting, setDetecting] = useState(false);
  const [detectError, setDetectError] = useState<string | null>(null);
  const [detectedSlug, setDetectedSlug] = useState<string | null>(null);

  useEffect(() => {
    if (!pickerOpen) {
      setDetectError(null);
      setDetectedSlug(null);
    }
  }, [pickerOpen]);

  if (!pickerOpen) return null;

  function handleSelect(slug: string) {
    setCitySlug(slug);
    closePicker();
  }

  function handleDetect() {
    if (!cities || cities.length === 0) return;
    if (!("geolocation" in navigator)) {
      setDetectError("Your phone does not support location detection.");
      return;
    }
    setDetecting(true);
    setDetectError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const my = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
        const usable = cities.filter((c) => c.slug !== "other");
        let nearest = usable[0];
        let best = Infinity;
        for (const c of usable) {
          const d = distanceKm(my, c);
          if (d < best) {
            best = d;
            nearest = c;
          }
        }
        if (!nearest) {
          setDetectError("Could not find a city near you.");
          setDetecting(false);
          return;
        }
        // If too far from any known city, suggest "Other".
        const slug = best < 250 ? nearest.slug : "other";
        setDetectedSlug(slug);
        setDetecting(false);
      },
      (err) => {
        setDetecting(false);
        if (err.code === err.PERMISSION_DENIED) {
          setDetectError("Location permission was denied. Please pick your city below.");
        } else {
          setDetectError("Could not detect your location. Please pick your city below.");
        }
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60_000 }
    );
  }

  const detected = detectedSlug ? cities?.find((c) => c.slug === detectedSlug) : null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-card w-full max-w-md max-h-[92vh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col animate-in slide-in-from-bottom-8 duration-300">
        {/* Header */}
        <div className="px-5 pt-5 pb-3 flex items-start justify-between border-b border-border">
          <div>
            <div className="flex items-center gap-2 text-primary">
              <MapPin size={22} />
              <h2 className="text-2xl font-black">Choose your city</h2>
            </div>
            <p className="font-serif text-2xl text-secondary mt-1">अपना शहर चुनें</p>
            <p className="text-sm text-muted-foreground mt-1">
              We'll show you work near you / आपके पास का काम दिखाएँगे
            </p>
          </div>
          {citySlug && (
            <button
              onClick={closePicker}
              className="p-2 rounded-full hover-elevate text-muted-foreground"
              aria-label="Close"
            >
              <X size={22} />
            </button>
          )}
        </div>

        {/* Detect button */}
        <div className="px-5 pt-4 pb-2">
          <button
            type="button"
            onClick={handleDetect}
            disabled={detecting}
            className="w-full bg-accent/10 text-accent border-2 border-accent/30 rounded-2xl py-3.5 px-4 font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-transform disabled:opacity-60"
          >
            {detecting ? (
              <Loader2 size={22} className="animate-spin" />
            ) : (
              <Crosshair size={22} />
            )}
            <span className="text-base">Use my location</span>
            <span className="text-muted-foreground">|</span>
            <span className="font-serif text-lg">मेरी जगह से</span>
          </button>
          {detectError && (
            <p className="text-destructive text-xs font-bold mt-2 px-1">{detectError}</p>
          )}
          {detected && (
            <div className="mt-3 bg-primary/5 border-2 border-primary/30 rounded-2xl p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Check size={20} className="text-primary shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-muted-foreground">Nearest city / नज़दीकी शहर</div>
                  <div className="font-bold text-foreground truncate">
                    <span className="font-serif">{detected.name_hi}</span>{" "}
                    <span className="text-muted-foreground text-sm">({detected.name_en})</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleSelect(detected.slug)}
                className="bg-primary text-primary-foreground rounded-xl px-3 py-2 font-bold text-sm shrink-0 active:scale-95"
              >
                Use this
              </button>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3 px-5 my-2">
          <div className="flex-1 h-px bg-border" />
          <span className="text-xs font-bold text-muted-foreground uppercase">Or pick / या चुनें</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        {/* City grid */}
        <div className="overflow-y-auto px-5 pb-6 pt-1 flex-1">
          {isLoading ? (
            <div className="flex items-center justify-center py-10 text-muted-foreground">
              <Loader2 size={28} className="animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {cities?.map((c) => {
                const selected = c.slug === citySlug;
                return (
                  <button
                    key={c.slug}
                    onClick={() => handleSelect(c.slug)}
                    className={`text-left rounded-2xl border-2 p-3 transition-all active:scale-[0.97] ${
                      selected
                        ? "border-primary bg-primary/10 text-primary shadow-sm"
                        : "border-border bg-background text-foreground hover-elevate"
                    }`}
                  >
                    <div className="font-serif font-black text-lg leading-tight">
                      {c.name_hi}
                    </div>
                    <div className="text-xs font-bold text-muted-foreground leading-tight mt-0.5 truncate">
                      {c.name_en}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function CityChip({ onClick }: { onClick: () => void }) {
  const { citySlug } = useCity();
  const { data: cities } = useListCities();
  const city = cities?.find((c) => c.slug === citySlug);

  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 bg-card border-2 border-card-border rounded-full pl-3 pr-4 py-2 shadow-sm active:scale-[0.97] transition-transform hover-elevate max-w-full"
    >
      <span className="bg-primary/10 text-primary p-1.5 rounded-full shrink-0">
        <MapPin size={16} />
      </span>
      <span className="flex flex-col items-start leading-[1.05] min-w-0">
        <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
          Your city / आपका शहर
        </span>
        <span className="font-bold truncate max-w-[180px]">
          {city ? (
            <>
              <span className="font-serif">{city.name_hi}</span>{" "}
              <span className="text-muted-foreground text-xs font-semibold">({city.name_en})</span>
            </>
          ) : (
            <span className="text-primary">Pick a city / शहर चुनें</span>
          )}
        </span>
      </span>
    </button>
  );
}
