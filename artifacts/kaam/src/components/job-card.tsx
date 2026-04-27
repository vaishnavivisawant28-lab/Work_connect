import React from 'react';
import type { Job } from '@workspace/api-client-react';
import { DynamicIcon } from './icons';
import { MapPin, Users, Clock, Phone } from 'lucide-react';
import { Link } from 'wouter';

interface JobCardProps {
  job: Job;
  categoryIcon?: string;
  categoryNameHi?: string;
  categoryNameEn?: string;
}

export function JobCard({ job, categoryIcon = 'MoreHorizontal', categoryNameHi = '', categoryNameEn = '' }: JobCardProps) {
  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 1) return 'Just now / अभी';
    if (hours < 24) return `${hours}h ago / ${hours} घंटे पहले`;
    return `${Math.floor(hours / 24)}d ago / ${Math.floor(hours / 24)} दिन पहले`;
  };

  return (
    <div className="bg-card rounded-2xl shadow-md p-4 mb-4 border border-card-border overflow-hidden active:scale-[0.98] transition-transform">
      <Link href={`/jobs/${job.id}`} className="block">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="bg-accent/10 p-3 rounded-xl text-accent">
              <DynamicIcon name={categoryIcon} size={32} />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight text-foreground line-clamp-2">{job.title}</h3>
              {categoryNameHi && (
                <div className="text-sm font-semibold text-muted-foreground mt-0.5">
                  {categoryNameHi} <span className="text-xs">({categoryNameEn})</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          <div className="bg-primary/10 text-primary px-3 py-1 rounded-lg flex items-center gap-1.5 font-bold">
            <span className="text-2xl font-serif">₹{job.wage_per_day}</span>
            <div className="flex flex-col text-[10px] leading-[1.1]">
              <span>/ रोज़</span>
              <span>/ day</span>
            </div>
          </div>
          <div className="bg-muted px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-muted-foreground text-sm font-semibold">
            <Users size={16} />
            <span>{job.workers_needed} <span className="text-xs font-normal">Need / चाहिए</span></span>
          </div>
        </div>

        <div className="flex flex-col gap-2 mb-4 text-sm text-foreground">
          <div className="flex items-center gap-2">
            <MapPin size={18} className="text-muted-foreground shrink-0" />
            <span className="font-medium truncate">{job.location}</span>
          </div>
          {job.city && job.city !== 'other' && (
            <div className="flex items-center gap-2 text-muted-foreground text-xs">
              <span className="bg-muted px-2 py-0.5 rounded-full font-bold uppercase tracking-wide">
                {job.city}
              </span>
            </div>
          )}
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock size={16} className="shrink-0" />
            <span className="text-xs font-medium">{timeAgo(job.posted_at)}</span>
          </div>
        </div>
      </Link>

      <a 
        href={`tel:${job.contact_phone}`} 
        className="w-full bg-[#16a34a] hover:bg-[#15803d] text-white rounded-xl py-3 px-4 flex items-center justify-center gap-2 shadow-lg transition-colors font-bold text-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <Phone size={24} />
        <div className="flex items-center gap-2">
          <span>Call Now</span>
          <span className="opacity-60 text-sm">|</span>
          <span className="font-serif">कॉल करें</span>
        </div>
      </a>
    </div>
  );
}
