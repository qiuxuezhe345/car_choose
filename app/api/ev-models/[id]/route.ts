import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { evModels } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const [model] = await db.select().from(evModels).where(eq(evModels.id, id)).limit(1);

  if (!model) {
    return NextResponse.json({ error: "未找到该车型" }, { status: 404 });
  }

  return NextResponse.json(model);
}
