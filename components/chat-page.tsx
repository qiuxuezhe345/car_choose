"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { ChevronDown, ChevronUp, Loader2, Paperclip, Send, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { saveFormDataLocally } from "@/lib/dify"

interface AgentThought {
  tool: string
  toolInput: string
  thought: string
}

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  thoughts?: AgentThought[]
  isStreaming?: boolean
}

interface ChatPageProps {
  formValues: Record<string, string>
}

export default function ChatPage({ formValues }: ChatPageProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [conversationId, setConversationId] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  // Send initial message with form values
  useEffect(() => {
    if (formValues && Object.keys(formValues).length > 0 && messages.length === 0) {
      saveFormDataLocally(formValues)
      const initialQuery = buildInitialQuery(formValues)
      setMessages([
        {
          id: "user-0",
          role: "user",
          content: initialQuery,
        },
      ])
      sendMessage(initialQuery, formValues, "")
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const sendMessage = useCallback(
    async (query: string, inputs: Record<string, string>, conversationId: string) => {
      setIsLoading(true)

      const assistantId = `assistant-${Date.now()}`
      setMessages((prev) => [
        ...prev,
        { id: assistantId, role: "assistant", content: "", thoughts: [], isStreaming: true },
      ])

      try {
        const res = await fetch("/api/dify/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query,
            conversation_id: conversationId,
            inputs,
            user: "guest",
          }),
        })

        if (!res.ok) {
          throw new Error("请求失败")
        }

        if (!res.body) {
          throw new Error("不支持流式响应")
        }

        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ""
        let currentAnswer = ""
        const thoughts: AgentThought[] = []
        let newConversationId = conversationId

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split("\n")

          // Keep the last potentially incomplete line in the buffer
          buffer = lines.pop() || ""

          for (const line of lines) {
            const trimmed = line.trim()
            if (!trimmed.startsWith("data:")) continue

            const jsonStr = trimmed.slice(5).trim()
            if (!jsonStr) continue

            try {
              const data = JSON.parse(jsonStr)
              console.log("[Dify SSE]", data.event, data)

              if (data.conversation_id && !newConversationId) {
                newConversationId = data.conversation_id
                setConversationId(data.conversation_id)
              }

              if (data.event === "agent_thought") {
                const thought: AgentThought = {
                  tool: data.tool ?? "",
                  toolInput: data.tool_input ?? "",
                  thought: data.thought ?? "",
                }
                thoughts.push(thought)
                // Accumulate content from both agent_thought.answer and agent_thought.thought
                if (data.answer) {
                  currentAnswer += data.answer
                }
                if (data.thought) {
                  currentAnswer += data.thought
                }
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId
                      ? { ...m, thoughts: [...thoughts], content: currentAnswer }
                      : m
                  )
                )
              } else if (data.event === "message") {
                currentAnswer += data.answer
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId
                      ? { ...m, content: currentAnswer, thoughts: [...thoughts] }
                      : m
                  )
                )
              } else if (data.event === "message_end") {
                // message_end may also carry a final answer in some cases
                const finalAnswer = currentAnswer || data.answer || ""
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId
                      ? { ...m, content: finalAnswer, thoughts: [...thoughts], isStreaming: false }
                      : m
                  )
                )
              } else if (data.event === "error") {
                throw new Error(data.message || "流式输出发生错误")
              }
            } catch {
              // Skip malformed JSON
            }
          }
        }

        // Ensure the final message is set
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: currentAnswer, thoughts: [...thoughts], isStreaming: false }
              : m
          )
        )
      } catch (error) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content: (error as Error).message || "发送失败，请重试",
                  isStreaming: false,
                }
              : m
          )
        )
      } finally {
        setIsLoading(false)
      }
    },
    []
  )

  const handleSend = useCallback(() => {
    const trimmed = input.trim()
    if (!trimmed || isLoading) return

    setInput("")
    setMessages((prev) => [...prev, { id: `user-${Date.now()}`, role: "user", content: trimmed }])
    sendMessage(trimmed, formValues, conversationId)
  }, [input, isLoading, formValues, conversationId, sendMessage])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault()
        handleSend()
      }
    },
    [handleSend]
  )

  return (
    <div className="flex h-full flex-col bg-zinc-950 text-white">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-white/10 bg-zinc-900/50 p-4">
        <div className="flex gap-3">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入消息，按 Enter 发送..."
            className="flex-1 resize-none border-white/10 bg-white/5 text-white placeholder:text-gray-500 focus:border-green-500 focus:ring-green-500/20 min-h-[44px] max-h-[120px]"
            rows={1}
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-4 self-end rounded-lg"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  )
}

function buildInitialQuery(formValues: Record<string, string>): string {
  const parts: string[] = []
  for (const [key, value] of Object.entries(formValues)) {
    if (value) {
      parts.push(`${key}: ${value}`)
    }
  }
  if (parts.length === 0) return "请推荐适合的新能源车"
  return `我的购车需求如下：\n${parts.join("\n")}\n\n请根据我的需求推荐最适合的新能源车。`
}

interface MessageBubbleProps {
  message: Message
}

function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user"

  return (
    <div className={cn("flex", isUser ? "justify-end" : "justify-start")}>
      <div className={cn("max-w-[75%] rounded-2xl px-4 py-3", isUser ? "bg-gradient-to-r from-green-600 to-blue-600 text-white" : "bg-white/5 text-gray-100")}>
        {!isUser && (
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-4 w-4 text-green-400" />
            <span className="text-xs font-medium text-green-400">AI 助手</span>
          </div>
        )}

        {/* Agent thoughts */}
        {message.thoughts && message.thoughts.length > 0 && (
          <ThoughtsPanel thoughts={message.thoughts} />
        )}

        {/* Message content with markdown */}
        <div className="max-w-none">
          {isUser ? (
            <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
          ) : (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code(props: React.ComponentPropsWithoutRef<"code">) {
                  const { className, children, ...rest } = props
                  const match = /language-(\w+)/.exec(className || "")
                  const isInline = !match && typeof children === "string" && !children.includes("\n")
                  return isInline ? (
                    <code className="bg-white/10 rounded px-1.5 py-0.5 text-sm" {...rest}>
                      {children}
                    </code>
                  ) : (
                    <pre className="bg-zinc-900 rounded-lg p-3 overflow-x-auto my-2">
                      <code className={cn("text-sm", className)} {...rest}>
                        {children}
                      </code>
                    </pre>
                  )
                },
                p(props: React.ComponentPropsWithoutRef<"p">) {
                  return <p className="whitespace-pre-wrap leading-relaxed my-1" {...props} />
                },
                ul(props: React.ComponentPropsWithoutRef<"ul">) {
                  return <ul className="list-disc pl-4 my-1" {...props} />
                },
                ol(props: React.ComponentPropsWithoutRef<"ol">) {
                  return <ol className="list-decimal pl-4 my-1" {...props} />
                },
                li(props: React.ComponentPropsWithoutRef<"li">) {
                  return <li className="my-0.5" {...props} />
                },
                h1(props: React.ComponentPropsWithoutRef<"h1">) {
                  return <h2 className="text-lg font-bold my-2" {...props} />
                },
                h2(props: React.ComponentPropsWithoutRef<"h2">) {
                  return <h3 className="text-base font-bold my-2" {...props} />
                },
                h3(props: React.ComponentPropsWithoutRef<"h3">) {
                  return <h4 className="text-sm font-bold my-1.5" {...props} />
                },
                blockquote(props: React.ComponentPropsWithoutRef<"blockquote">) {
                  return (
                    <blockquote className="border-l-2 border-green-500 pl-3 my-2 text-gray-400" {...props} />
                  )
                },
                table(props: React.ComponentPropsWithoutRef<"table">) {
                  return (
                    <div className="overflow-x-auto my-2">
                      <table className="border-collapse border border-white/20 text-sm" {...props} />
                    </div>
                  )
                },
                th(props: React.ComponentPropsWithoutRef<"th">) {
                  return (
                    <th className="border border-white/20 px-3 py-1.5 bg-white/5 font-semibold" {...props} />
                  )
                },
                td(props: React.ComponentPropsWithoutRef<"td">) {
                  return <td className="border border-white/20 px-3 py-1.5" {...props} />
                },
                a(props: React.ComponentPropsWithoutRef<"a">) {
                  return <a target="_blank" rel="noopener noreferrer" className="text-green-400 underline" {...props} />
                },
              }}
            >
              {message.content || (message.isStreaming ? "正在思考..." : "")}
            </ReactMarkdown>
          )}
        </div>

        {message.isStreaming && !message.content && (
          <div className="flex items-center gap-2 py-1">
            <div className="h-1.5 w-1.5 rounded-full bg-green-400 animate-bounce" />
            <div className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: "0.2s" }} />
            <div className="h-1.5 w-1.5 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: "0.4s" }} />
          </div>
        )}
      </div>
    </div>
  )
}

interface ThoughtsPanelProps {
  thoughts: AgentThought[]
}

function ThoughtsPanel({ thoughts }: ThoughtsPanelProps) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="mb-3 rounded-lg border border-amber-500/20 bg-amber-500/5">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-2 px-3 py-2 text-xs text-amber-400 hover:text-amber-300 transition-colors"
      >
        <Sparkles className="h-3.5 w-3.5" />
        <span className="font-medium">AI 思考过程</span>
        {expanded ? (
          <ChevronUp className="ml-auto h-3.5 w-3.5" />
        ) : (
          <ChevronDown className="ml-auto h-3.5 w-3.5" />
        )}
      </button>

      {expanded && (
        <div className="px-3 pb-3 space-y-2">
          {thoughts.map((thought, index) => (
            <div key={index} className="text-xs text-gray-400 space-y-1">
              {thought.tool && (
                <div className="flex items-center gap-1.5">
                  <Paperclip className="h-3 w-3 text-blue-400" />
                  <span className="text-blue-400 font-medium">使用工具:</span>
                  <span>{thought.tool}</span>
                  {thought.toolInput && (
                    <span className="text-gray-500 ml-1">
                      → {truncateJson(thought.toolInput)}
                    </span>
                  )}
                </div>
              )}
              {thought.thought && (
                <div className="text-gray-400 leading-relaxed pl-5">
                  {thought.thought}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function truncateJson(str: string): string {
  try {
    const parsed = JSON.parse(str)
    const short = JSON.stringify(parsed)
    return short.length > 60 ? short.slice(0, 60) + "..." : short
  } catch {
    return str.length > 60 ? str.slice(0, 60) + "..." : str
  }
}
