"use client"

import { useEffect, useState } from "react"
import { Loader2, Lock, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface LoginFormProps {
  initialMode?: "login" | "signup"
  onSuccess: (email: string) => void
}

export default function LoginForm({ initialMode = "login", onSuccess }: LoginFormProps) {
  const [mode, setMode] = useState<"login" | "signup">(initialMode)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setMode(initialMode)
    setError("")
    setNotice("")
  }, [initialMode])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setNotice("")
    setLoading(true)

    try {
      const res = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json().catch(() => null)
      if (!res.ok) {
        throw new Error(data?.error || "操作失败，请稍后重试")
      }

      if (mode === "signup" && data.requiresEmailConfirmation) {
        setNotice("注册成功，请前往邮箱完成验证后再登录。")
        setMode("login")
        setPassword("")
        return
      }

      onSuccess(data.user.email)
    } catch (err) {
      setError(err instanceof Error ? err.message : "操作失败，请稍后重试")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto flex max-w-md flex-col gap-5 py-8">
      <div className="space-y-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-green-500/30 bg-green-500/10 text-green-300">
          {mode === "login" ? <Lock className="h-5 w-5" /> : <Mail className="h-5 w-5" />}
        </div>
        <h3 className="text-2xl font-semibold text-white">
          {mode === "login" ? "登录后使用 AI 选车助手" : "注册 AI 选车助手账号"}
        </h3>
        <p className="text-sm text-zinc-400">
          Agent 推荐能力仅对登录用户开放，请使用邮箱继续。
        </p>
      </div>

      <div className="space-y-2">
        <Label className="text-white" htmlFor="agent-email">
          邮箱
        </Label>
        <Input
          id="agent-email"
          type="email"
          autoComplete="email"
          className="border-white/10 bg-white/5 text-white placeholder:text-zinc-500 focus:border-green-500 focus:ring-green-500/20"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@example.com"
          required
        />
      </div>

      <div className="space-y-2">
        <Label className="text-white" htmlFor="agent-password">
          密码
        </Label>
        <Input
          id="agent-password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          className="border-white/10 bg-white/5 text-white placeholder:text-zinc-500 focus:border-green-500 focus:ring-green-500/20"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="请输入至少 6 位密码"
          minLength={6}
          required
        />
      </div>

      {notice && <p className="rounded-md bg-green-500/10 px-3 py-2 text-sm text-green-300">{notice}</p>}
      {error && <p className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>}

      <Button
        type="submit"
        disabled={loading}
        className="w-full rounded-full bg-gradient-to-r from-green-600 to-blue-600 py-6 text-white hover:from-green-700 hover:to-blue-700"
      >
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        {mode === "login" ? "登录" : "注册账号"}
      </Button>

      <button
        type="button"
        className="text-sm text-zinc-400 transition-colors hover:text-green-300"
        onClick={() => {
          setMode((current) => (current === "login" ? "signup" : "login"))
          setError("")
          setNotice("")
        }}
      >
        {mode === "login" ? "还没有账号？去注册" : "已有账号？去登录"}
      </button>
    </form>
  )
}
