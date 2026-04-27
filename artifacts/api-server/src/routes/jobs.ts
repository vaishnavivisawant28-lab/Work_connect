import { Router, type IRouter, type Request, type Response } from "express";
import { db, jobsTable, verifiedPhonesTable } from "@workspace/db";
import { and, desc, eq, ilike } from "drizzle-orm";
import {
  ListJobsQueryParams,
  ListJobsResponse,
  CreateJobBody,
  GetJobParams,
  GetJobResponse,
  GetJobsSummaryQueryParams,
  GetJobsSummaryResponse,
  GetRecentJobsQueryParams,
  GetRecentJobsResponse,
} from "@workspace/api-zod";
import { CATEGORY_SLUGS } from "../lib/categories";
import { CITY_SLUGS } from "../lib/cities";
import { isValidAadhaar, aadhaarLast4 } from "../lib/aadhaar";

const router: IRouter = Router();

function normalizePhone(p: string): string {
  return p.replace(/\D/g, "").slice(-15);
}

function rowToPublicJob(row: typeof jobsTable.$inferSelect) {
  // Note: contactAddress is intentionally NOT returned — kept private for accountability.
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    wage_per_day: row.wagePerDay,
    city: row.city,
    location: row.location,
    contact_name: row.contactName,
    contact_phone: row.contactPhone,
    workers_needed: row.workersNeeded,
    posted_at: row.postedAt.toISOString(),
    phone_verified: row.phoneVerified,
    aadhaar_last4: row.aadhaarLast4,
  };
}

router.get("/jobs/summary", async (req, res) => {
  const parsed = GetJobsSummaryQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }
  const { city } = parsed.data;

  const conditions = [];
  if (city && CITY_SLUGS.has(city)) {
    conditions.push(eq(jobsTable.city, city));
  }
  const rows = await db
    .select()
    .from(jobsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  const total_jobs = rows.length;
  const average_wage_per_day =
    total_jobs === 0 ? 0 : Math.round(rows.reduce((s, r) => s + r.wagePerDay, 0) / total_jobs);
  const total_workers_needed = rows.reduce((s, r) => s + r.workersNeeded, 0);

  const byCategory = new Map<string, number>();
  for (const r of rows) byCategory.set(r.category, (byCategory.get(r.category) ?? 0) + 1);
  const jobs_by_category = Array.from(byCategory.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);

  const byLocation = new Map<string, number>();
  for (const r of rows) {
    const key = r.location.trim();
    byLocation.set(key, (byLocation.get(key) ?? 0) + 1);
  }
  const top_locations = Array.from(byLocation.entries())
    .map(([location, count]) => ({ location, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const data = GetJobsSummaryResponse.parse({
    total_jobs,
    average_wage_per_day,
    total_workers_needed,
    jobs_by_category,
    top_locations,
  });
  res.json(data);
});

router.get("/jobs/recent", async (req, res) => {
  const parsed = GetRecentJobsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }
  const { city } = parsed.data;
  const conditions = [];
  if (city && CITY_SLUGS.has(city)) {
    conditions.push(eq(jobsTable.city, city));
  }

  const rows = await db
    .select()
    .from(jobsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(jobsTable.postedAt))
    .limit(8);
  const data = GetRecentJobsResponse.parse(rows.map(rowToPublicJob));
  res.json(data);
});

router.get("/jobs", async (req: Request, res: Response) => {
  const parsed = ListJobsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }
  const { category, location, city } = parsed.data;

  const conditions = [];
  if (city && CITY_SLUGS.has(city)) conditions.push(eq(jobsTable.city, city));
  if (category && CATEGORY_SLUGS.has(category)) conditions.push(eq(jobsTable.category, category));
  if (location && location.trim().length > 0) {
    conditions.push(ilike(jobsTable.location, `%${location.trim()}%`));
  }

  const rows = await db
    .select()
    .from(jobsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(jobsTable.postedAt));

  const data = ListJobsResponse.parse(rows.map(rowToPublicJob));
  res.json(data);
});

router.post("/jobs", async (req: Request, res: Response) => {
  const parsed = CreateJobBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.issues });
    return;
  }
  const body = parsed.data;
  if (!CATEGORY_SLUGS.has(body.category)) {
    res.status(400).json({ error: "Unknown category" });
    return;
  }
  if (!CITY_SLUGS.has(body.city)) {
    res.status(400).json({ error: "Unknown city" });
    return;
  }
  if (!isValidAadhaar(body.aadhaar_number)) {
    res.status(400).json({ error: "Aadhaar number is not valid. Please double-check the 12 digits." });
    return;
  }

  const phone = normalizePhone(body.contact_phone);
  const [verified] = await db
    .select()
    .from(verifiedPhonesTable)
    .where(eq(verifiedPhonesTable.phone, phone))
    .limit(1);
  if (!verified) {
    res.status(400).json({
      error: "Phone number is not verified. Please verify your phone with the OTP first.",
    });
    return;
  }

  const [row] = await db
    .insert(jobsTable)
    .values({
      title: body.title,
      description: body.description,
      category: body.category,
      wagePerDay: body.wage_per_day,
      city: body.city,
      location: body.location,
      contactName: body.contact_name,
      contactPhone: phone,
      contactAddress: body.contact_address,
      aadhaarLast4: aadhaarLast4(body.aadhaar_number),
      phoneVerified: true,
      workersNeeded: body.workers_needed ?? 1,
    })
    .returning();

  if (!row) {
    res.status(500).json({ error: "Failed to create job" });
    return;
  }

  const data = GetJobResponse.parse(rowToPublicJob(row));
  res.status(201).json(data);
});

router.get("/jobs/:id", async (req: Request, res: Response) => {
  const parsed = GetJobParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const { id } = parsed.data;

  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(id)) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const [row] = await db
    .select()
    .from(jobsTable)
    .where(eq(jobsTable.id, id))
    .limit(1);

  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const data = GetJobResponse.parse(rowToPublicJob(row));
  res.json(data);
});

export default router;
