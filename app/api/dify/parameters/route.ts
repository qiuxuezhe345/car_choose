import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const apiKey = process.env.DIFY_EV_AGENT
  if (!apiKey) {
    return NextResponse.json(
      { error: "Dify API key not configured" },
      { status: 500 }
    )
  }

  const searchParams = request.nextUrl.searchParams
  const user = searchParams.get("user")

  if (!user) {
    return NextResponse.json(
      { error: "Missing user parameter" },
      { status: 400 }
    )
  }

  try {
    const res = await fetch(
      `https://api.dify.ai/v1/parameters?user=${encodeURIComponent(user)}`,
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
