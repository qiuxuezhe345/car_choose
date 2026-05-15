import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { evModels } from "@/lib/db/schema";
import { count } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get("pageSize") || "30", 10)));
  const offset = (page - 1) * pageSize;

  const [result] = await db.select({ total: count() }).from(evModels);
  const models = await db.select().from(evModels).limit(pageSize).offset(offset);

  return NextResponse.json({
    data: models,
    total: result.total,
    page,
    pageSize,
    totalPages: Math.ceil(result.total / pageSize),
  });
}
