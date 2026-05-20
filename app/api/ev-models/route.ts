import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { evModels } from "@/lib/db/schema";
import { and, asc, count, eq, gte, lte } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get("pageSize") || "30", 10)));
  const brand = searchParams.get("brand")?.trim();
  const minPriceWan = parseFloat(searchParams.get("minPrice") || "");
  const maxPriceWan = parseFloat(searchParams.get("maxPrice") || "");
  const offset = (page - 1) * pageSize;
  const filters = [];

  if (brand) {
    filters.push(eq(evModels.brand, brand));
  }

  if (Number.isFinite(minPriceWan)) {
    filters.push(gte(evModels.priceMax, String(minPriceWan * 10000)));
  }

  if (Number.isFinite(maxPriceWan)) {
    filters.push(lte(evModels.priceMin, String(maxPriceWan * 10000)));
  }

  const where = filters.length > 0 ? and(...filters) : undefined;
  const [result] = await db.select({ total: count() }).from(evModels).where(where);
  const models = await db.select().from(evModels).where(where).limit(pageSize).offset(offset);
  const brands = await db
    .selectDistinct({ brand: evModels.brand })
    .from(evModels)
    .orderBy(asc(evModels.brand));

  return NextResponse.json({
    data: models,
    brands: brands.map((item) => item.brand),
    total: result.total,
    page,
    pageSize,
    totalPages: Math.ceil(result.total / pageSize),
  });
}
