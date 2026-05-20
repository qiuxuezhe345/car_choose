import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"

export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json(
      { error: "请先登录后再使用 AI 选车助手" },
      { status: 401 }
    )
  }

  const apiKey = process.env.DIFY_EV_AGENT
  if (!apiKey) {
    return NextResponse.json(
      { error: "Dify API key not configured" },
      { status: 500 }
    )
  }

  try {
    const res = await fetch(
      `https://api.dify.ai/v1/parameters?user=${encodeURIComponent(session.email)}`,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
        next: { revalidate: 3600 },
      }
    )

    if (!res.ok) {
      const errorText = await res.text()
      return NextResponse.json(
        { error: "Dify API error", details: errorText },
        { status: res.status }
      )
    }

    const data = await res.json()
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch Dify parameters", details: (error as Error).message },
      { status: 500 }
    )
  }
}
