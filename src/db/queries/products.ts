import { desc, eq } from "drizzle-orm";
import type { AppDatabase } from "@/db";
import {
  clickEvents,
  manualProducts,
  media,
  redirects,
  type ManualProductRecord,
  type MediaRecord,
  type RedirectRecord,
} from "@/db/schema";

export async function listManualProducts(db: AppDatabase, limit = 100): Promise<ManualProductRecord[]> {
  return db.select().from(manualProducts).orderBy(desc(manualProducts.updatedAt)).limit(limit);
}

export async function upsertManualProduct(
  db: AppDatabase,
  input: {
    asin: string;
    asinUk?: string | null;
    asinCa?: string | null;
    title: string;
    brand?: string | null;
    model?: string | null;
    imageUrl?: string | null;
    imageAlt?: string | null;
    specs?: Record<string, string>;
    burrSizeMm?: number | null;
    burrType?: (typeof manualProducts.$inferInsert)["burrType"];
    retention?: string | null;
    doseType?: (typeof manualProducts.$inferInsert)["doseType"];
    brewMethods?: string[];
    grindSettings?: number | null;
    hopperCapacityG?: number | null;
    groundsBinG?: number | null;
    heightCm?: number | null;
    noiseDb?: number | null;
    portafilterSizes?: string[];
    espressoSuitability?: string | null;
    burrMaterial?: string | null;
    ourRating?: number | null;
    ourVerdict?: string | null;
    pros?: string[];
    cons?: string[];
    bestFor?: string | null;
  },
  nowSec: number = Math.floor(Date.now() / 1000)
): Promise<ManualProductRecord> {
  const cleanAsin = input.asin.trim().toUpperCase();
  const payload = {
    asin: cleanAsin,
    asinUk: input.asinUk?.trim().toUpperCase() || null,
    asinCa: input.asinCa?.trim().toUpperCase() || null,
    title: input.title.trim(),
    brand: input.brand ?? null,
    model: input.model ?? null,
    imageUrl: input.imageUrl ?? null,
    imageAlt: input.imageAlt ?? null,
    specsJson: JSON.stringify(input.specs ?? {}),
    burrSizeMm: input.burrSizeMm ?? null,
    burrType: input.burrType ?? null,
    retention: input.retention ?? null,
    doseType: input.doseType ?? null,
    brewMethodsJson: JSON.stringify(input.brewMethods ?? []),
    grindSettings: input.grindSettings ?? null,
    hopperCapacityG: input.hopperCapacityG ?? null,
    groundsBinG: input.groundsBinG ?? null,
    heightCm: input.heightCm ?? null,
    noiseDb: input.noiseDb ?? null,
    portafilterSizesJson: JSON.stringify(input.portafilterSizes ?? []),
    espressoSuitability: input.espressoSuitability ?? null,
    burrMaterial: input.burrMaterial ?? null,
    ourRating: input.ourRating ?? null,
    ourVerdict: input.ourVerdict ?? null,
    prosJson: JSON.stringify(input.pros ?? []),
    consJson: JSON.stringify(input.cons ?? []),
    bestFor: input.bestFor ?? null,
    createdAt: nowSec,
    updatedAt: nowSec,
  };

  return db
    .insert(manualProducts)
    .values(payload)
    .onConflictDoUpdate({
      target: manualProducts.asin,
      set: {
        asinUk: payload.asinUk,
        asinCa: payload.asinCa,
        title: payload.title,
        brand: payload.brand,
        model: payload.model,
        imageUrl: payload.imageUrl,
        imageAlt: payload.imageAlt,
        specsJson: payload.specsJson,
        burrSizeMm: payload.burrSizeMm,
        burrType: payload.burrType,
        retention: payload.retention,
        doseType: payload.doseType,
        brewMethodsJson: payload.brewMethodsJson,
        grindSettings: payload.grindSettings,
        hopperCapacityG: payload.hopperCapacityG,
        groundsBinG: payload.groundsBinG,
        heightCm: payload.heightCm,
        noiseDb: payload.noiseDb,
        portafilterSizesJson: payload.portafilterSizesJson,
        espressoSuitability: payload.espressoSuitability,
        burrMaterial: payload.burrMaterial,
        ourRating: payload.ourRating,
        ourVerdict: payload.ourVerdict,
        prosJson: payload.prosJson,
        consJson: payload.consJson,
        bestFor: payload.bestFor,
        updatedAt: nowSec,
      },
    })
    .returning()
    .get();
}

export async function insertMediaRecord(
  db: AppDatabase,
  input: {
    r2Key: string;
    url: string;
    filename: string;
    mimeType: string;
    sizeBytes: number;
    width?: number | null;
    height?: number | null;
    altText?: string | null;
  },
  nowSec: number = Math.floor(Date.now() / 1000)
): Promise<MediaRecord> {
  return db
    .insert(media)
    .values({
      r2Key: input.r2Key,
      url: input.url,
      filename: input.filename,
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
      width: input.width ?? null,
      height: input.height ?? null,
      altText: input.altText ?? null,
      createdAt: nowSec,
    })
    .returning()
    .get();
}

export async function listMediaRecords(db: AppDatabase, limit = 60): Promise<MediaRecord[]> {
  return db.select().from(media).orderBy(desc(media.createdAt)).limit(limit);
}

export async function recordClickEvent(
  db: AppDatabase,
  input: {
    postId?: number | null;
    asin?: string | null;
    country?: string | null;
    placement?: string | null;
  },
  nowSec: number = Math.floor(Date.now() / 1000)
): Promise<void> {
  await db.insert(clickEvents).values({
    postId: input.postId ?? null,
    asin: input.asin ? input.asin.trim().toUpperCase() : null,
    country: input.country ? input.country.toLowerCase() : "other",
    placement: input.placement ?? "inline",
    clickedAt: nowSec,
  });
}

export async function findRedirectByPath(
  db: AppDatabase,
  fromPath: string
): Promise<RedirectRecord | undefined> {
  const normalized = fromPath.startsWith("/") ? fromPath : `/${fromPath}`;
  return db.select().from(redirects).where(eq(redirects.fromPath, normalized)).get();
}

