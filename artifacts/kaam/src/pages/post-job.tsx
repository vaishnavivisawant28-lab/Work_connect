import React, { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useCreateJob, useListCategories, useListCities } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { DynamicIcon } from '@/components/icons';
import { useCity } from '@/lib/city-context';
import { Briefcase, FileText, MapPin, Phone, User, Users, Wallet, Loader2, CheckCircle2, PlusCircle, Building2, ChevronDown } from 'lucide-react';

const formSchema = z.object({
  title: z.string().min(3, "Title too short").max(120),
  description: z.string().min(1, "Description needed").max(1000),
  category: z.string().min(1, "Select a category"),
  wage_per_day: z.coerce.number().min(1, "Must be greater than 0"),
  city: z.string().min(1, "Select a city"),
  location: z.string().min(1, "Area is required").max(200),
  contact_name: z.string().min(1, "Name is required").max(80),
  contact_phone: z.string().min(10, "Valid phone needed").max(15),
  workers_needed: z.coerce.number().min(1).default(1),
});

type FormValues = z.infer<typeof formSchema>;

export default function PostJob() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { data: categories } = useListCategories();
  const { data: cities } = useListCities();
  const { citySlug } = useCity();
  const createJob = useCreateJob();
  const [successJobId, setSuccessJobId] = useState<string | null>(null);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      workers_needed: 1,
      city: citySlug ?? '',
    }
  });

  // If user picks/changes their city after the form mounts, update the default.
  useEffect(() => {
    if (citySlug && !watch('city')) {
      setValue('city', citySlug, { shouldValidate: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [citySlug]);

  const selectedCategory = watch('category');
  const selectedCity = watch('city');
  const selectedCityObj = cities?.find(c => c.slug === selectedCity);

  const onSubmit = async (data: FormValues) => {
    try {
      const result = await createJob.mutateAsync({ data });
      queryClient.invalidateQueries({ queryKey: ['/api/jobs'] });
      queryClient.invalidateQueries({ queryKey: ['/api/jobs/recent'] });
      queryClient.invalidateQueries({ queryKey: ['/api/jobs/summary'] });

      setSuccessJobId(result.id);
    } catch (error) {
      console.error('Failed to create job', error);
    }
  };

  if (successJobId) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] p-6 text-center animate-in fade-in slide-in-from-bottom-4">
        <div className="bg-[#16a34a]/10 text-[#16a34a] p-6 rounded-full mb-6">
          <CheckCircle2 size={64} />
        </div>
        <h1 className="text-3xl font-black mb-2">Job Posted!</h1>
        <h2 className="text-4xl font-serif font-bold text-primary mb-8">काम दर्ज हो गया</h2>

        <div className="w-full space-y-4">
          <button
            onClick={() => setLocation(`/jobs/${successJobId}`)}
            className="w-full bg-primary text-primary-foreground py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2"
          >
            <span>View Job / काम देखें</span>
          </button>
          <button
            onClick={() => {
              setSuccessJobId(null);
              setValue('title', '');
              setValue('description', '');
            }}
            className="w-full bg-muted text-muted-foreground py-4 rounded-2xl font-bold text-lg"
          >
            Post Another / एक और बताएँ
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24">
      <div className="bg-secondary pt-8 pb-6 px-4 rounded-b-3xl shadow-md mb-6 sticky top-0 z-10">
        <h1 className="text-3xl font-black flex items-center gap-3 text-secondary-foreground">
          <PlusCircle size={32} />
          <span>Post Work</span>
          <span className="text-xl opacity-50">|</span>
          <span className="font-serif text-4xl">काम बताओ</span>
        </h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="px-4 space-y-8">

        {/* Category Picker */}
        <section>
          <Label icon={<Briefcase />} en="What kind of work?" hi="किस तरह का काम है?" />
          <div className="grid grid-cols-3 gap-3 mt-3">
            {categories?.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setValue('category', cat.slug, { shouldValidate: true })}
                className={`p-3 rounded-2xl border-2 flex flex-col items-center text-center gap-2 transition-all ${
                  selectedCategory === cat.slug
                    ? 'border-primary bg-primary/10 text-primary scale-105 shadow-md'
                    : 'border-border bg-card text-foreground hover:bg-muted'
                }`}
              >
                <DynamicIcon name={cat.icon} size={32} />
                <div className="flex flex-col">
                  <span className="font-bold text-sm leading-tight">{cat.name_hi}</span>
                  <span className="font-semibold text-[10px] opacity-80 leading-tight">{cat.name_en}</span>
                </div>
              </button>
            ))}
          </div>
          {errors.category && <ErrorMsg msg={errors.category.message} />}
        </section>

        {/* Title */}
        <section>
          <Label icon={<FileText />} en="Short Title" hi="काम का नाम" />
          <input
            {...register('title')}
            placeholder="e.g. Need plumber for tap repair"
            className="w-full mt-2 bg-card border-2 border-input rounded-2xl p-4 text-lg font-bold focus:border-primary focus:ring-0 outline-none transition-colors"
          />
          {errors.title && <ErrorMsg msg={errors.title.message} />}
        </section>

        {/* Wage */}
        <section>
          <Label icon={<Wallet />} en="Daily Wage (₹)" hi="एक दिन की मज़दूरी (₹)" />
          <div className="relative mt-2">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-serif font-black text-muted-foreground">₹</span>
            <input
              type="number"
              {...register('wage_per_day')}
              placeholder="500"
              className="w-full bg-card border-2 border-input rounded-2xl p-4 pl-10 text-2xl font-black focus:border-primary focus:ring-0 outline-none transition-colors"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">/ day (रोज़)</span>
          </div>
          {errors.wage_per_day && <ErrorMsg msg={errors.wage_per_day.message} />}
        </section>

        {/* Workers Needed */}
        <section>
          <Label icon={<Users />} en="Workers Needed" hi="कितने लोग चाहिए?" />
          <div className="flex items-center gap-4 mt-2">
            <button
              type="button"
              onClick={() => setValue('workers_needed', Math.max(1, (watch('workers_needed') || 1) - 1))}
              className="bg-muted w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold text-foreground active:scale-95"
            >-</button>
            <input
              type="number"
              {...register('workers_needed')}
              className="flex-1 bg-card border-2 border-input rounded-2xl p-4 text-center text-2xl font-black focus:border-primary outline-none"
            />
            <button
              type="button"
              onClick={() => setValue('workers_needed', (watch('workers_needed') || 1) + 1)}
              className="bg-primary text-primary-foreground w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold active:scale-95"
            >+</button>
          </div>
        </section>

        {/* City */}
        <section>
          <Label icon={<Building2 />} en="City" hi="शहर" />
          <div className="relative mt-2">
            <select
              {...register('city')}
              className="w-full appearance-none bg-card border-2 border-input rounded-2xl p-4 pr-12 text-lg font-bold focus:border-primary outline-none"
            >
              <option value="">— Select city / शहर चुनें —</option>
              {cities?.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name_hi} ({c.name_en})
                </option>
              ))}
            </select>
            <ChevronDown size={22} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          </div>
          {selectedCityObj && selectedCityObj.slug !== 'other' && (
            <p className="text-xs text-muted-foreground font-semibold mt-2 px-1">
              Workers in <span className="font-bold text-foreground">{selectedCityObj.name_en}</span> will see this job.
            </p>
          )}
          {errors.city && <ErrorMsg msg={errors.city.message} />}
        </section>

        {/* Location */}
        <section>
          <Label icon={<MapPin />} en="Area / Locality" hi="इलाका / जगह" />
          <input
            {...register('location')}
            placeholder="e.g. Andheri East, Near Metro"
            className="w-full mt-2 bg-card border-2 border-input rounded-2xl p-4 text-lg font-bold focus:border-primary outline-none"
          />
          {errors.location && <ErrorMsg msg={errors.location.message} />}
        </section>

        {/* Contact Info */}
        <div className="bg-muted p-4 rounded-3xl space-y-6 border border-border">
          <section>
            <Label icon={<User />} en="Your Name" hi="आपका नाम" />
            <input
              {...register('contact_name')}
              className="w-full mt-2 bg-card border-2 border-input rounded-2xl p-4 font-bold focus:border-primary outline-none"
            />
            {errors.contact_name && <ErrorMsg msg={errors.contact_name.message} />}
          </section>

          <section>
            <Label icon={<Phone />} en="Phone Number" hi="फ़ोन नंबर" />
            <input
              type="tel"
              {...register('contact_phone')}
              placeholder="10 digit number"
              className="w-full mt-2 bg-card border-2 border-input rounded-2xl p-4 text-xl font-bold focus:border-primary outline-none tracking-wider"
            />
            {errors.contact_phone && <ErrorMsg msg={errors.contact_phone.message} />}
          </section>
        </div>

        {/* Description (Optional) */}
        <section>
          <Label icon={<FileText />} en="More Details" hi="और जानकारी" />
          <textarea
            {...register('description')}
            rows={3}
            placeholder="Any specific skills needed, timings, etc..."
            className="w-full mt-2 bg-card border-2 border-input rounded-2xl p-4 font-medium focus:border-primary outline-none resize-none"
          />
          {errors.description && <ErrorMsg msg={errors.description.message} />}
        </section>

        {/* Submit */}
        <button
          type="submit"
          disabled={createJob.isPending}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-5 rounded-2xl font-black text-xl flex items-center justify-center gap-3 shadow-xl active:scale-[0.98] transition-all disabled:opacity-70 disabled:scale-100"
        >
          {createJob.isPending ? (
            <Loader2 size={32} className="animate-spin" />
          ) : (
            <>
              <div className="flex flex-col items-center">
                <span>POST JOB</span>
                <span className="font-serif text-2xl mt-1">काम डालें</span>
              </div>
            </>
          )}
        </button>

      </form>
    </div>
  );
}

function Label({ icon, en, hi }: { icon: React.ReactNode, en: string, hi: string }) {
  return (
    <div className="flex items-center gap-2 text-foreground">
      <div className="text-muted-foreground">{icon}</div>
      <div className="flex items-baseline gap-2">
        <span className="font-serif font-bold text-xl">{hi}</span>
        <span className="text-sm font-bold text-muted-foreground">({en})</span>
      </div>
    </div>
  );
}

function ErrorMsg({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <div className="text-destructive text-sm font-bold mt-1 px-2">{msg}</div>;
}
