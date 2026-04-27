import React from 'react';
import { useRoute, Link } from 'wouter';
import { useGetJob, getGetJobQueryKey, useListCategories, useListCities } from '@workspace/api-client-react';
import { DynamicIcon } from '@/components/icons';
import { MapPin, Users, Clock, Phone, MessageSquare, ArrowLeft, User, Building2, ShieldCheck } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function JobDetail() {
  const [, params] = useRoute('/jobs/:id');
  const id = params?.id || '';

  const { data: job, isLoading, error } = useGetJob(id, { 
    query: { enabled: !!id, queryKey: getGetJobQueryKey(id) } 
  });
  
  const { data: categories } = useListCategories();
  const { data: cities } = useListCities();

  if (isLoading) {
    return (
      <div className="p-4 space-y-6">
        <Skeleton className="h-8 w-12 rounded-full mb-6" />
        <div className="flex justify-center mb-6">
          <Skeleton className="h-24 w-24 rounded-3xl" />
        </div>
        <Skeleton className="h-10 w-3/4 mx-auto" />
        <Skeleton className="h-6 w-1/2 mx-auto" />
        <Skeleton className="h-32 w-full mt-8 rounded-2xl" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="p-8 text-center flex flex-col items-center justify-center min-h-[60vh]">
        <div className="bg-destructive/10 text-destructive p-4 rounded-full mb-4">
          <XCircle size={48} />
        </div>
        <h2 className="text-2xl font-bold mb-2">Job not found</h2>
        <p className="text-muted-foreground font-serif text-lg mb-6">काम नहीं मिला</p>
        <Link href="/jobs" className="bg-primary text-primary-foreground font-bold py-3 px-6 rounded-xl inline-flex items-center gap-2">
          <ArrowLeft size={20} />
          Go Back / वापस जाएँ
        </Link>
      </div>
    );
  }

  const category = categories?.find(c => c.slug === job.category);
  const city = cities?.find(c => c.slug === job.city);

  return (
    <div className="bg-background min-h-screen pb-safe">
      {/* Top Nav */}
      <div className="p-4 flex items-center">
        <Link href="/jobs" className="bg-card p-3 rounded-full shadow-sm active:scale-95 transition-transform border border-border text-foreground">
          <ArrowLeft size={24} />
        </Link>
      </div>

      <div className="px-6 pb-24">
        {/* Category Icon Header */}
        <div className="flex flex-col items-center mb-6 text-center animate-in fade-in slide-in-from-top-4">
          <div className="bg-accent/10 text-accent p-6 rounded-[2rem] shadow-sm mb-4">
            <DynamicIcon name={category?.icon || 'MoreHorizontal'} size={64} />
          </div>
          <h1 className="text-3xl font-bold text-foreground leading-tight mb-2">{job.title}</h1>
          {category && (
            <div className="flex items-center gap-2 text-muted-foreground font-bold bg-muted px-4 py-1.5 rounded-full">
              <span className="text-sm">{category.name_en}</span>
              <span className="text-xs opacity-50">|</span>
              <span className="text-base font-serif">{category.name_hi}</span>
            </div>
          )}
        </div>

        {/* Wage Card */}
        <div className="bg-primary/10 border border-primary/20 rounded-3xl p-6 flex flex-col items-center justify-center mb-6 shadow-inner text-primary">
          <div className="text-6xl font-serif font-black mb-1">₹{job.wage_per_day}</div>
          <div className="flex items-center gap-2 text-lg font-bold">
            <span>per day</span>
            <span className="opacity-50">|</span>
            <span className="font-serif">रोज़ का</span>
          </div>
        </div>

        {/* Trust Panel */}
        {(job.phone_verified || job.aadhaar_last4) && (
          <div className="bg-[#16a34a]/5 border-2 border-[#16a34a]/30 rounded-2xl p-4 mb-6">
            <div className="flex items-center gap-2 mb-2 text-[#15803d]">
              <ShieldCheck size={20} />
              <span className="font-black text-sm uppercase tracking-wide">Verified Poster</span>
              <span className="text-muted-foreground">|</span>
              <span className="font-serif font-bold">पक्का पोस्टर</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {job.phone_verified && (
                <span className="inline-flex items-center gap-1.5 bg-card border border-[#16a34a]/30 px-3 py-1.5 rounded-full text-sm font-bold">
                  <ShieldCheck size={14} className="text-[#15803d]" />
                  Phone verified / फ़ोन ✓
                </span>
              )}
              {job.aadhaar_last4 && (
                <span className="inline-flex items-center gap-1.5 bg-card border border-[#16a34a]/30 px-3 py-1.5 rounded-full text-sm font-bold">
                  <ShieldCheck size={14} className="text-[#15803d]" />
                  Aadhaar •••• {job.aadhaar_last4}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          {city && (
            <div className="bg-card border border-card-border p-4 rounded-2xl flex flex-col gap-2 col-span-2">
              <div className="text-muted-foreground flex items-center gap-1.5">
                <Building2 size={18} />
                <span className="text-xs font-bold uppercase tracking-wider">City / शहर</span>
              </div>
              <div className="font-bold text-foreground text-lg">
                <span className="font-serif">{city.name_hi}</span>{" "}
                <span className="text-muted-foreground text-sm">({city.name_en})</span>
              </div>
            </div>
          )}
          <div className="bg-card border border-card-border p-4 rounded-2xl flex flex-col gap-2">
            <div className="text-muted-foreground flex items-center gap-1.5">
              <MapPin size={18} />
              <span className="text-xs font-bold uppercase tracking-wider">Area / इलाका</span>
            </div>
            <div className="font-bold text-foreground">{job.location}</div>
          </div>
          
          <div className="bg-card border border-card-border p-4 rounded-2xl flex flex-col gap-2">
            <div className="text-muted-foreground flex items-center gap-1.5">
              <Users size={18} />
              <span className="text-xs font-bold uppercase tracking-wider">Needed / चाहिए</span>
            </div>
            <div className="font-bold text-foreground">{job.workers_needed} workers</div>
          </div>

          <div className="bg-card border border-card-border p-4 rounded-2xl flex flex-col gap-2">
            <div className="text-muted-foreground flex items-center gap-1.5">
              <User size={18} />
              <span className="text-xs font-bold uppercase tracking-wider">Contact / नाम</span>
            </div>
            <div className="font-bold text-foreground">{job.contact_name}</div>
          </div>

          <div className="bg-card border border-card-border p-4 rounded-2xl flex flex-col gap-2">
            <div className="text-muted-foreground flex items-center gap-1.5">
              <Clock size={18} />
              <span className="text-xs font-bold uppercase tracking-wider">Posted / समय</span>
            </div>
            <div className="font-bold text-foreground text-sm">
              {new Date(job.posted_at).toLocaleDateString()}
            </div>
          </div>
        </div>

        {/* Description */}
        {job.description && (
          <div className="bg-card border border-card-border p-6 rounded-3xl mb-8">
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
              <span>Details</span>
              <span>|</span>
              <span className="font-serif">विवरण</span>
            </h3>
            <p className="text-foreground leading-relaxed whitespace-pre-wrap font-medium">
              {job.description}
            </p>
          </div>
        )}
      </div>

      {/* Floating Call + Text Buttons */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/80 backdrop-blur-md border-t border-border max-w-md mx-auto z-50">
        <div className="grid grid-cols-2 gap-3">
          <a
            href={`tel:${job.contact_phone}`}
            className="bg-[#16a34a] hover:bg-[#15803d] text-white rounded-2xl py-4 px-4 flex items-center justify-center gap-3 shadow-xl transition-all active:scale-[0.98]"
          >
            <Phone size={26} className="animate-pulse" />
            <div className="flex flex-col items-start leading-tight">
              <span className="font-black text-base">CALL</span>
              <span className="font-serif font-bold text-lg">कॉल करें</span>
            </div>
          </a>
          <a
            href={`sms:${job.contact_phone}?body=${encodeURIComponent(`Hi, I saw your job "${job.title}" on Kaam (काम). Is it still open?`)}`}
            className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-2xl py-4 px-4 flex items-center justify-center gap-3 shadow-xl transition-all active:scale-[0.98]"
          >
            <MessageSquare size={26} />
            <div className="flex flex-col items-start leading-tight">
              <span className="font-black text-base">TEXT</span>
              <span className="font-serif font-bold text-lg">मैसेज</span>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}
import { XCircle } from 'lucide-react';
