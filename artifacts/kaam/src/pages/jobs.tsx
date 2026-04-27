import React, { useState, useEffect } from 'react';
import { useSearch } from 'wouter';
import { useListJobs, useListCategories, getListJobsQueryKey } from '@workspace/api-client-react';
import { JobCard } from '@/components/job-card';
import { DynamicIcon } from '@/components/icons';
import { CityChip } from '@/components/city-picker';
import { useCity, useCurrentCity } from '@/lib/city-context';
import { Search, MapPin, XCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function Jobs() {
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const initialCategory = searchParams.get('category') || undefined;
  const initialLocation = searchParams.get('location') || '';

  const [category, setCategory] = useState<string | undefined>(initialCategory);
  const [location, setLocation] = useState<string>(initialLocation);

  const { openPicker } = useCity();
  const { city } = useCurrentCity();

  // Sync with URL changes (e.g. when navigating from category tile)
  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  // Debounce location for API call
  const [debouncedLocation, setDebouncedLocation] = useState(location);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedLocation(location), 500);
    return () => clearTimeout(timer);
  }, [location]);

  const { data: categories, isLoading: isCategoriesLoading } = useListCategories();

  const queryParams = {
    city: city?.slug,
    category,
    location: debouncedLocation || undefined,
  };
  const { data: jobs, isLoading: isJobsLoading } = useListJobs(
    queryParams,
    { query: { queryKey: getListJobsQueryKey(queryParams) } }
  );

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <div className="bg-card pt-6 pb-4 px-4 shadow-sm border-b border-border sticky top-0 z-10">
        <h1 className="text-2xl font-bold flex items-center gap-2 mb-3">
          <span>Find Work</span>
          <span className="text-muted-foreground">|</span>
          <span className="font-serif text-primary">काम ढूँढो</span>
        </h1>

        <div className="mb-3">
          <CityChip onClick={openPicker} />
        </div>

        <div className="relative mb-4">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-muted-foreground">
            <MapPin size={20} />
          </div>
          <input
            type="text"
            placeholder={city ? `Area in ${city.name_en} / ${city.name_hi} में इलाका` : "Search by area / इलाके से खोजें..."}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full bg-background border border-input rounded-xl py-3 pl-10 pr-10 text-base font-medium focus:outline-none focus:ring-2 focus:ring-ring"
          />
          {location && (
            <button
              onClick={() => setLocation('')}
              className="absolute inset-y-0 right-3 flex items-center text-muted-foreground hover:text-foreground"
            >
              <XCircle size={20} />
            </button>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 snap-x hide-scrollbar">
          <button
            onClick={() => setCategory(undefined)}
            className={`snap-start shrink-0 flex items-center gap-2 px-4 py-2 rounded-full border transition-colors font-bold text-sm ${
              !category
                ? 'bg-primary border-primary text-primary-foreground'
                : 'bg-background border-border text-foreground'
            }`}
          >
            All / सब
          </button>
          {isCategoriesLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-24 rounded-full shrink-0" />
            ))
          ) : categories?.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => setCategory(cat.slug)}
              className={`snap-start shrink-0 flex items-center gap-2 px-4 py-2 rounded-full border transition-colors ${
                category === cat.slug
                  ? 'bg-primary border-primary text-primary-foreground'
                  : 'bg-background border-border text-foreground hover:bg-accent/5'
              }`}
            >
              <DynamicIcon name={cat.icon} size={16} />
              <div className="flex flex-col items-start leading-[1.1]">
                <span className="text-xs font-bold">{cat.name_hi}</span>
                <span className="text-[10px] font-semibold opacity-90">{cat.name_en}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 space-y-4">
        {isJobsLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full rounded-2xl" />
          ))
        ) : jobs?.length ? (
          jobs.map(job => {
            const cat = categories?.find(c => c.slug === job.category);
            return (
              <JobCard
                key={job.id}
                job={job}
                categoryIcon={cat?.icon}
                categoryNameHi={cat?.name_hi}
                categoryNameEn={cat?.name_en}
              />
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center px-4">
            <div className="bg-muted w-24 h-24 rounded-full flex items-center justify-center mb-4 text-muted-foreground">
              <Search size={40} />
            </div>
            <h3 className="text-xl font-bold mb-1">
              No work found {city ? `in ${city.name_en}` : ''}
            </h3>
            <p className="text-muted-foreground font-serif text-lg mb-6">
              {city ? `${city.name_hi} में कोई काम नहीं मिला` : 'कोई काम नहीं मिला'}
            </p>
            <div className="flex flex-col gap-2 w-full max-w-xs">
              {(category || location) && (
                <button
                  onClick={() => { setCategory(undefined); setLocation(''); }}
                  className="bg-secondary text-secondary-foreground font-bold py-3 px-6 rounded-xl"
                >
                  Clear filters / फ़िल्टर हटाएँ
                </button>
              )}
              <button
                onClick={openPicker}
                className="bg-card border-2 border-border text-foreground font-bold py-3 px-6 rounded-xl"
              >
                Change city / शहर बदलें
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
