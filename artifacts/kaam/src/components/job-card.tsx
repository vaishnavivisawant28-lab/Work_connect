import React from 'react';
import type { Job } from '@workspace/api-client-react';
import { DynamicIcon } from './icons';
import { MapPin, Users, Clock, Phone, MessageSquare, ShieldCheck } from 'lucide-react';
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

  const smsBody = encodeURIComponent(
    `Hi, I saw your job "${job.title}" on Kaam (काम). Is it still open?`
  );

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

        <div className="flex flex-wrap gap-2 mb-3">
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

        {/* Trust badges */}
        {(job.phone_verified || job.aadhaar_last4) && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {job.phone_verified && (
              <span className="inline-flex items-center gap-1 bg-[#16a34a]/10 text-[#15803d] px-2 py-0.5 rounded-md text-[11px] font-bold">
                <ShieldCheck size={12} />
                Phone ✓ / फ़ोन ✓
              </span>
            )}
            {job.aadhaar_last4 && (
              <span className="inline-flex items-center gap-1 bg-accent/10 text-accent px-2 py-0.5 rounded-md text-[11px] font-bold">
                <ShieldCheck size={12} />
                ID •••• {job.aadhaar_last4}
              </span>
            )}
          </div>
        )}

        <div className="flex flex-col gap-1.5 mb-4 text-sm text-foreground">
          <div className="flex items-center gap-2">
            <MapPin size={18} className="text-muted-foreground shrink-0" />
            <span className="font-medium truncate">{job.location}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock size={16} className="shrink-0" />
            <span className="text-xs font-medium">{timeAgo(job.posted_at)}</span>
          </div>
        </div>
      </Link>

      <div className="grid grid-cols-2 gap-2">
        <a
          href={`tel:${job.contact_phone}`}
          className="bg-[#16a34a] hover:bg-[#15803d] text-white rounded-xl py-2.5 px-3 flex items-center justify-center gap-2 shadow-md transition-colors font-bold"
          onClick={(e) => e.stopPropagation()}
        >
          <Phone size={20} />
          <div className="flex flex-col items-start leading-tight">
            <span className="text-sm">Call</span>
            <span className="font-serif text-xs opacity-90">कॉल</span>
          </div>
        </a>
        <a
          href={`sms:${job.contact_phone}?body=${smsBody}`}
          className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-xl py-2.5 px-3 flex items-center justify-center gap-2 shadow-md transition-colors font-bold"
          onClick={(e) => e.stopPropagation()}
        >
          <MessageSquare size={20} />
          <div className="flex flex-col items-start leading-tight">
            <span className="text-sm">Text</span>
            <span className="font-serif text-xs opacity-90">मैसेज</span>
          </div>
        </a>
      </div>
    </div>
  );
}
