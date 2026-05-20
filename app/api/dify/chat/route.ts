import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"

export async function POST(request: NextRequest) {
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
    const body = await request.json()
    const { query, conversation_id, inputs } = body

    if (!query && conversation_id) {
      return NextResponse.json(
        { error: "query is required" },
        { status: 400 }
      )
    }

    const res = await fetch("https://api.dify.ai/v1/chat-messages", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: inputs ?? {},
        query: query ?? "",
        response_mode: "streaming",
        conversation_id: conversation_id ?? "",
        user: session.email,
      }),
    })

    if (!res.ok) {
      const errorText = await res.text()
      return NextResponse.json(
        { error: "Dify API error", details: errorText },
        { status: res.status }
      )
    }

    // Forward the SSE stream
    return new NextResponse(res.body, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    })
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to send chat message", details: (error as Error).message },
      { status: 500 }
    )
  }
}
