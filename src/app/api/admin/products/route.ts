import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { listManualProducts, upsertManualProduct } from "@/db/queries/products";
import { manualProducts } from "@/db/schema";
import { apiError, requireAdminApi } from "@/lib/api-auth";
import { BREW_METHODS, PORTAFILTER_SIZES, DOSE_TYPES, BURR_TYPES } from "@/lib/constants";
import { httpUrlSchema } from "@/lib/validators";

const asinSchema = z
  .string()
  .regex(/^[A-Z0-9]{10}$/i, "ASIN must be 10 alphanumeric characters");

const manualProductSchema = z.object({
  asin: asinSchema,
  asinUk: asinSchema.optional().nullable().or(z.literal("")),
  asinCa: asinSchema.optional().nullable().or(z.literal("")),
  title: z.string().min(2).max(300),
  brand: z.string().max(120).optional().nullable(),
  model: z.string().max(120).optional().nullable(),
  imageUrl: httpUrlSchema.optional().nullable().or(z.literal("")),
  imageAlt: z.string().max(250).optional().nullable(),
  burrSizeMm: z.number().int().min(0).max(50000).optional().nullable(),
  burrType: z.enum(BURR_TYPES).optional().nullable(),
  retention: z.string().max(200).optional().nullable(),
  doseType: z.enum(DOSE_TYPES).optional().nullable(),
  brewMethods: z.array(z.enum(BREW_METHODS)).optional().default([]),
  grindSettings: z.number().int().min(0).max(1000).optional().nullable(),
  hopperCapacityG: z.number().int().min(0).max(10000).optional().nullable(),
  groundsBinG: z.number().int().min(0).max(10000).optional().nullable(),
  heightCm: z.number().min(0).max(200).optional().nullable(),
  noiseDb: z.number().int().min(0).max(120).optional().nullable(),
  portafilterSizes: z.array(z.enum(PORTAFILTER_SIZES)).optional().default([]),
  espressoSuitability: z.string().max(200).optional().nullable(),
  burrMaterial: z.string().max(200).optional().nullable(),
  ourRating: z.number().min(1).max(5).optional().nullable(),
  ourVerdict: z.string().max(1500).optional().nullable(),
  bestFor: z.string().max(100).optional().nullable(),
  pros: z.array(z.string()).optional().default([]),
  cons: z.array(z.string()).optional().default([]),
  specs: z.record(z.string(), z.string()).optional().default({}),
});

export async function GET(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const products = await listManualProducts(auth.db, 200);
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("VALIDATION_ERROR", "Invalid JSON body.", 422);
  }

  const parsed = manualProductSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid product input.", 422, parsed.error.flatten());
  }

  const saved = await upsertManualProduct(auth.db, {
    ...parsed.data,
    asinUk: parsed.data.asinUk || null,
    asinCa: parsed.data.asinCa || null,
    imageUrl: parsed.data.imageUrl || null,
  });

  return NextResponse.json({ product: saved }, { status: 201 });
}

export async function PATCH(request: Request) {
  return POST(request);
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const asin = searchParams.get("asin")?.trim().toUpperCase();
  if (!asin) {
    return apiError("VALIDATION_ERROR", "ASIN is required.", 422);
  }

  await auth.db.delete(manualProducts).where(eq(manualProducts.asin, asin));
  return NextResponse.json({ ok: true });
}
