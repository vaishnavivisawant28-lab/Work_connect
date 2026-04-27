import React, { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  useCreateJob,
  useListCategories,
  useListCities,
  useSendOtp,
  useVerifyOtp,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { DynamicIcon } from '@/components/icons';
import { useCity } from '@/lib/city-context';
import {
  Briefcase,
  FileText,
  MapPin,
  Phone,
  User,
  Users,
  Wallet,
  Loader2,
  CheckCircle2,
  PlusCircle,
  Building2,
  ChevronDown,
  Home as HomeIcon,
  ShieldCheck,
  KeyRound,
  Send,
  AlertCircle,
} from 'lucide-react';

// Verhoeff (mirror of server-side, used for instant client-side feedback only).
const D = [
  [0,1,2,3,4,5,6,7,8,9],[1,2,3,4,0,6,7,8,9,5],[2,3,4,0,1,7,8,9,5,6],
  [3,4,0,1,2,8,9,5,6,7],[4,0,1,2,3,9,5,6,7,8],[5,9,8,7,6,0,4,3,2,1],
  [6,5,9,8,7,1,0,4,3,2],[7,6,5,9,8,2,1,0,4,3],[8,7,6,5,9,3,2,1,0,4],
  [9,8,7,6,5,4,3,2,1,0],
];
const P = [
  [0,1,2,3,4,5,6,7,8,9],[1,5,7,6,2,8,3,0,9,4],[5,8,0,3,7,9,6,1,4,2],
  [8,9,1,6,0,4,3,5,2,7],[9,4,5,3,1,2,6,8,7,0],[4,2,8,6,5,7,3,9,0,1],
  [2,7,9,3,8,0,6,4,1,5],[7,0,4,6,9,1,3,2,5,8],
];
function isValidAadhaar(input: string): boolean {
  const digits = input.replace(/\D/g, '');
  if (digits.length !== 12) return false;
  if (digits[0] === '0' || digits[0] === '1') return false;
  let c = 0;
  const reversed = digits.split('').map(Number).reverse();
  for (let i = 0; i < reversed.length; i++) c = D[c][P[i % 8][reversed[i]]];
  return c === 0;
}
function digitsOnly(s: string): string { return s.replace(/\D/g, ''); }
function formatAadhaar(d: string): string {
  const digits = digitsOnly(d).slice(0, 12);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
}

const formSchema = z.object({
  title: z.string().min(3, 'Title too short').max(120),
  description: z.string().min(1, 'Description needed').max(1000),
  category: z.string().min(1, 'Select a category'),
  wage_per_day: z.coerce.number().min(1, 'Must be greater than 0'),
  city: z.string().min(1, 'Select a city'),
  location: z.string().min(1, 'Area is required').max(200),
  contact_name: z.string().min(1, 'Name is required').max(80),
  contact_address: z.string().min(5, 'Please enter your full address').max(300),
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
  const sendOtp = useSendOtp();
  const verifyOtp = useVerifyOtp();
  const [successJobId, setSuccessJobId] = useState<string | null>(null);

  // Verification state — these live OUTSIDE the form so they're not serialized.
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpStage, setOtpStage] = useState<'idle' | 'sent' | 'verified'>('idle');
  const [otpError, setOtpError] = useState<string | null>(null);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [aadhaarRaw, setAadhaarRaw] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);

  const phoneDigits = digitsOnly(phone);
  const aadhaarValid = isValidAadhaar(aadhaarRaw);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { workers_needed: 1, city: citySlug ?? '' },
  });

  useEffect(() => {
    if (citySlug && !watch('city')) setValue('city', citySlug, { shouldValidate: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [citySlug]);

  const selectedCategory = watch('category');
  const selectedCity = watch('city');
  const selectedCityObj = cities?.find(c => c.slug === selectedCity);

  async function handleSendOtp() {
    setOtpError(null);
    setDevCode(null);
    if (phoneDigits.length < 10) {
      setOtpError('Please enter a 10-digit phone number first.');
      return;
    }
    try {
      const result = await sendOtp.mutateAsync({ data: { phone: phoneDigits } });
      setOtpStage('sent');
      if (result.dev_code) setDevCode(result.dev_code);
    } catch (e: any) {
      setOtpError('Could not send code. Please try again.');
    }
  }

  async function handleVerifyOtp() {
    setOtpError(null);
    if (digitsOnly(otp).length < 4) {
      setOtpError('Please enter the code sent to your phone.');
      return;
    }
    try {
      const result = await verifyOtp.mutateAsync({
        data: { phone: phoneDigits, code: digitsOnly(otp) },
      });
      if (result.verified) {
        setOtpStage('verified');
        setOtpError(null);
      } else {
        setOtpError(result.error || 'Wrong code.');
      }
    } catch (e: any) {
      const msg = e?.response?.data?.error || e?.message || 'Wrong code.';
      setOtpError(msg);
    }
  }

  function handleResetPhone() {
    setOtpStage('idle');
    setOtp('');
    setDevCode(null);
    setOtpError(null);
  }

  const onSubmit = async (data: FormValues) => {
    setSubmitError(null);
    if (otpStage !== 'verified') {
      setSubmitError('Please verify your phone number first.');
      return;
    }
    if (!aadhaarValid) {
      setSubmitError('Please enter a valid 12-digit Aadhaar number.');
      return;
    }
    try {
      const result = await createJob.mutateAsync({
        data: {
          ...data,
          contact_phone: phoneDigits,
          aadhaar_number: digitsOnly(aadhaarRaw),
        },
      });
      queryClient.invalidateQueries({ queryKey: ['/api/jobs'] });
      queryClient.invalidateQueries({ queryKey: ['/api/jobs/recent'] });
      queryClient.invalidateQueries({ queryKey: ['/api/jobs/summary'] });
      setSuccessJobId(result.id);
    } catch (e: any) {
      const msg = e?.response?.data?.error || e?.message || 'Could not post job.';
      setSubmitError(msg);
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
        <p className="text-secondary-foreground/80 text-sm font-semibold mt-2 flex items-center gap-1.5">
          <ShieldCheck size={14} /> Verify your details so workers can trust you
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="px-4 space-y-8">

        {/* Category */}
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

        {/* Workers */}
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
                <option key={c.slug} value={c.slug}>{c.name_hi} ({c.name_en})</option>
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

        {/* Area */}
        <section>
          <Label icon={<MapPin />} en="Area / Locality" hi="इलाका / जगह" />
          <input
            {...register('location')}
            placeholder="e.g. Andheri East, Near Metro"
            className="w-full mt-2 bg-card border-2 border-input rounded-2xl p-4 text-lg font-bold focus:border-primary outline-none"
          />
          {errors.location && <ErrorMsg msg={errors.location.message} />}
        </section>

        {/* === Trust & Verification === */}
        <div className="bg-[#fffbef] border-2 border-[#f59e0b]/40 p-4 rounded-3xl space-y-6">
          <div className="flex items-start gap-2">
            <ShieldCheck size={24} className="text-[#15803d] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-black text-lg leading-tight">Verify yourself</h3>
              <p className="font-serif text-lg leading-tight text-muted-foreground">अपनी पहचान दर्ज करें</p>
              <p className="text-xs text-muted-foreground mt-1">
                Workers will see badges that say your phone and ID are verified. This builds trust and helps with accountability if anything goes wrong.
              </p>
            </div>
          </div>

          {/* Name */}
          <section>
            <Label icon={<User />} en="Your Name" hi="आपका नाम" />
            <input
              {...register('contact_name')}
              className="w-full mt-2 bg-card border-2 border-input rounded-2xl p-4 font-bold focus:border-primary outline-none"
            />
            {errors.contact_name && <ErrorMsg msg={errors.contact_name.message} />}
          </section>

          {/* Phone with OTP */}
          <section>
            <Label icon={<Phone />} en="Phone Number" hi="फ़ोन नंबर" />
            <div className="flex gap-2 mt-2">
              <input
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => {
                  setPhone(digitsOnly(e.target.value).slice(0, 12));
                  if (otpStage !== 'idle') handleResetPhone();
                }}
                placeholder="10 digits"
                disabled={otpStage === 'verified'}
                className={`flex-1 bg-card border-2 rounded-2xl p-4 text-xl font-bold outline-none tracking-wider ${
                  otpStage === 'verified' ? 'border-[#16a34a] bg-[#16a34a]/5 text-[#15803d]' : 'border-input focus:border-primary'
                }`}
              />
              {otpStage === 'verified' ? (
                <div className="bg-[#16a34a] text-white rounded-2xl px-4 flex items-center font-bold gap-1.5">
                  <CheckCircle2 size={22} />
                  <span>Verified</span>
                </div>
              ) : otpStage === 'idle' ? (
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={sendOtp.isPending || phoneDigits.length < 10}
                  className="bg-primary text-primary-foreground rounded-2xl px-4 font-bold flex items-center gap-1.5 disabled:opacity-50 active:scale-95 transition-transform"
                >
                  {sendOtp.isPending ? <Loader2 size={20} className="animate-spin" /> : <Send size={18} />}
                  <span className="text-sm">Send code</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleResetPhone}
                  className="bg-muted text-foreground rounded-2xl px-4 font-bold text-sm"
                >
                  Change
                </button>
              )}
            </div>

            {otpStage === 'sent' && (
              <div className="mt-3 bg-card border-2 border-primary/30 rounded-2xl p-3 space-y-2 animate-in slide-in-from-top-2">
                <div className="flex items-center gap-2 text-primary font-bold text-sm">
                  <KeyRound size={16} />
                  <span>Enter the 6-digit code we sent to {phoneDigits}</span>
                </div>
                {devCode && (
                  <div className="bg-[#fffbef] border border-[#f59e0b]/30 rounded-lg p-2 text-xs">
                    <span className="font-bold text-[#92400e]">Demo mode:</span>
                    <span className="text-foreground"> your code is </span>
                    <span className="font-mono font-black tracking-widest text-foreground">{devCode}</span>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      (This will be sent via SMS once an SMS provider is connected.)
                    </p>
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={otp}
                    onChange={(e) => setOtp(digitsOnly(e.target.value).slice(0, 6))}
                    placeholder="••••••"
                    className="flex-1 bg-background border-2 border-input rounded-xl p-3 text-2xl font-mono font-black tracking-[0.5em] text-center focus:border-primary outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyOtp}
                    disabled={verifyOtp.isPending || otp.length < 4}
                    className="bg-primary text-primary-foreground rounded-xl px-4 font-bold disabled:opacity-50 active:scale-95"
                  >
                    {verifyOtp.isPending ? <Loader2 size={20} className="animate-spin" /> : 'Verify'}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={sendOtp.isPending}
                  className="text-xs font-bold text-accent hover:underline"
                >
                  Resend code / दोबारा भेजें
                </button>
              </div>
            )}

            {otpError && (
              <div className="mt-2 flex items-center gap-1.5 text-destructive text-sm font-bold">
                <AlertCircle size={14} /> {otpError}
              </div>
            )}
          </section>

          {/* Address */}
          <section>
            <Label icon={<HomeIcon />} en="Your Address" hi="आपका पता" />
            <textarea
              {...register('contact_address')}
              rows={2}
              placeholder="House/Flat number, street, area, pincode"
              className="w-full mt-2 bg-card border-2 border-input rounded-2xl p-4 font-medium focus:border-primary outline-none resize-none"
            />
            <p className="text-xs text-muted-foreground mt-1 px-1">
              Kept private — only used for security & accountability.
            </p>
            {errors.contact_address && <ErrorMsg msg={errors.contact_address.message} />}
          </section>

          {/* Aadhaar */}
          <section>
            <Label icon={<ShieldCheck />} en="Aadhaar Number" hi="आधार नंबर" />
            <div className="relative mt-2">
              <input
                type="tel"
                inputMode="numeric"
                value={formatAadhaar(aadhaarRaw)}
                onChange={(e) => setAadhaarRaw(digitsOnly(e.target.value).slice(0, 12))}
                placeholder="1234 5678 9012"
                className={`w-full bg-card border-2 rounded-2xl p-4 pr-12 text-xl font-bold tracking-wider outline-none ${
                  aadhaarRaw.length === 0
                    ? 'border-input focus:border-primary'
                    : aadhaarValid
                      ? 'border-[#16a34a] bg-[#16a34a]/5'
                      : 'border-destructive/40'
                }`}
              />
              {aadhaarRaw.length === 12 && (
                <span className="absolute right-4 top-1/2 -translate-y-1/2">
                  {aadhaarValid ? (
                    <CheckCircle2 size={24} className="text-[#16a34a]" />
                  ) : (
                    <AlertCircle size={24} className="text-destructive" />
                  )}
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1 px-1">
              Only the last 4 digits will be shown publicly (e.g. <span className="font-mono">•••• •••• {aadhaarRaw.slice(-4) || 'XXXX'}</span>).
            </p>
            {aadhaarRaw.length === 12 && !aadhaarValid && (
              <ErrorMsg msg="This Aadhaar number's checksum is wrong. Please re-check the digits." />
            )}
          </section>
        </div>

        {/* Description */}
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

        {submitError && (
          <div className="bg-destructive/10 border-2 border-destructive/30 rounded-2xl p-3 flex items-start gap-2 text-destructive">
            <AlertCircle size={20} className="shrink-0 mt-0.5" />
            <span className="font-bold text-sm">{submitError}</span>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={createJob.isPending || otpStage !== 'verified' || !aadhaarValid}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-5 rounded-2xl font-black text-xl flex items-center justify-center gap-3 shadow-xl active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {createJob.isPending ? (
            <Loader2 size={32} className="animate-spin" />
          ) : (
            <div className="flex flex-col items-center">
              <span>POST JOB</span>
              <span className="font-serif text-2xl mt-1">काम डालें</span>
            </div>
          )}
        </button>
        {(otpStage !== 'verified' || !aadhaarValid) && (
          <p className="text-center text-xs font-bold text-muted-foreground -mt-4">
            Verify phone & Aadhaar to enable / फ़ोन और आधार पक्का करें
          </p>
        )}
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
