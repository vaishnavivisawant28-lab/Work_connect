import React from 'react';
import { Link } from 'wouter';
import {
  useGetJobsSummary,
  useListCategories,
  useGetRecentJobs
} from '@workspace/api-client-react';
import { DynamicIcon } from '@/components/icons';
import { JobCard } from '@/components/job-card';
import { CityChip } from '@/components/city-picker';
import { useCity, useCurrentCity } from '@/lib/city-context';
import { Briefcase, PlusCircle, TrendingUp, Users, Wallet } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const { openPicker } = useCity();
  const { city } = useCurrentCity();
  const cityParam = city ? { city: city.slug } : undefined;

  const { data: summary, isLoading: isSummaryLoading } = useGetJobsSummary(cityParam);
  const { data: categories, isLoading: isCategoriesLoading } = useListCategories();
  const { data: recentJobs, isLoading: isRecentJobsLoading } = useGetRecentJobs(cityParam);

  return (
    <div className="p-4 space-y-7 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <header className="text-center pt-6 pb-2">
        <h1 className="text-5xl font-serif font-extrabold text-primary drop-shadow-sm">Kaam</h1>
        <h2 className="text-4xl font-serif font-bold text-secondary mt-1">काम</h2>
        <p className="text-muted-foreground font-semibold mt-2 text-lg">Your Daily Work Noticeboard</p>
      </header>

      {/* City Chip */}
      <div className="flex justify-center">
        <CityChip onClick={openPicker} />
      </div>

      {/* Main Actions */}
      <div className="grid grid-cols-2 gap-4">
        <Link href="/jobs" className="bg-primary text-primary-foreground p-6 rounded-3xl shadow-xl hover:shadow-2xl active:scale-[0.98] transition-all flex flex-col items-center text-center gap-3">
          <Briefcase size={48} />
          <div>
            <div className="text-2xl font-bold font-serif mb-1">काम ढूँढो</div>
            <div className="text-sm font-semibold opacity-90 uppercase tracking-wide">Find Work</div>
          </div>
        </Link>
        <Link href="/post" className="bg-secondary text-secondary-foreground p-6 rounded-3xl shadow-xl hover:shadow-2xl active:scale-[0.98] transition-all flex flex-col items-center text-center gap-3">
          <PlusCircle size={48} />
          <div>
            <div className="text-2xl font-bold font-serif mb-1">काम बताओ</div>
            <div className="text-sm font-semibold opacity-90 uppercase tracking-wide">Post Work</div>
          </div>
        </Link>
      </div>

      {/* Stats Strip */}
      <div className="bg-card rounded-2xl p-4 shadow-sm border border-card-border">
        {isSummaryLoading ? (
          <div className="flex justify-between items-center px-2">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-16" />)}
          </div>
        ) : summary ? (
          <div className="flex justify-between items-center text-center">
            <div className="flex flex-col items-center">
              <TrendingUp className="text-primary mb-1" size={20} />
              <div className="text-xl font-bold">{summary.total_jobs}</div>
              <div className="text-[10px] text-muted-foreground font-semibold uppercase">Jobs / काम</div>
            </div>
            <div className="w-px h-8 bg-border"></div>
            <div className="flex flex-col items-center">
              <Wallet className="text-primary mb-1" size={20} />
              <div className="text-xl font-bold">₹{Math.round(summary.average_wage_per_day)}</div>
              <div className="text-[10px] text-muted-foreground font-semibold uppercase">Avg / औसत</div>
            </div>
            <div className="w-px h-8 bg-border"></div>
            <div className="flex flex-col items-center">
              <Users className="text-primary mb-1" size={20} />
              <div className="text-xl font-bold">{summary.total_workers_needed}</div>
              <div className="text-[10px] text-muted-foreground font-semibold uppercase">Needed / चाहिए</div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Categories */}
      <section>
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <span>Categories</span>
          <span className="text-muted-foreground text-base">|</span>
          <span className="font-serif">श्रेणियाँ</span>
        </h3>
        <div className="grid grid-cols-4 gap-3">
          {isCategoriesLoading ? (
            Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="aspect-square rounded-2xl" />
            ))
          ) : categories?.map((cat) => (
            <Link key={cat.slug} href={`/jobs?category=${cat.slug}`} className="bg-card border border-card-border p-3 rounded-2xl flex flex-col items-center text-center gap-2 active:scale-95 transition-transform shadow-sm">
              <div className="text-accent">
                <DynamicIcon name={cat.icon} size={28} />
              </div>
              <div className="flex flex-col items-center w-full">
                <span className="text-[11px] font-bold text-foreground leading-tight truncate w-full">{cat.name_hi}</span>
                <span className="text-[9px] font-semibold text-muted-foreground leading-tight truncate w-full">{cat.name_en}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Jobs */}
      <section>
        <div className="flex justify-between items-end mb-4">
          <h3 className="text-xl font-bold flex flex-col">
            <span>Recent Work {city ? `in ${city.name_en}` : ''}</span>
            <span className="font-serif text-primary text-lg leading-tight">
              नया काम {city ? city.name_hi + ' में' : ''}
            </span>
          </h3>
          <Link href="/jobs" className="text-sm font-bold text-accent bg-accent/10 px-3 py-1.5 rounded-full">
            See all / सब देखें
          </Link>
        </div>

        <div className="space-y-4">
          {isRecentJobsLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-48 w-full rounded-2xl" />
            ))
          ) : recentJobs?.length ? (
            recentJobs.map(job => {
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
            <div className="text-center p-8 bg-card rounded-2xl border-dashed border-2 border-border">
              <p className="text-muted-foreground font-medium">
                No recent jobs {city ? `in ${city.name_en}` : ''} yet.
              </p>
              <p className="text-muted-foreground text-sm font-serif mt-1">
                {city ? `${city.name_hi} में अभी कोई काम नहीं।` : 'अभी कोई काम नहीं।'}
              </p>
              {city && (
                <button
                  onClick={openPicker}
                  className="mt-3 text-primary font-bold text-sm underline"
                >
                  Try a different city / दूसरा शहर देखें
                </button>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
