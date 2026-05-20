"use client"

import { useCallback, useState } from "react"
import { Button } from "@/components/ui/button"
import PulsingBorderShader from "./components/pulsing-border-shader"
import * as Dialog from "@radix-ui/react-dialog"
import { ArrowRight, LogOut, X, Zap } from "lucide-react"
import DynamicForm from "./components/dynamic-form"
import ChatPage from "./components/chat-page"
import LoginForm from "./components/login-form"

type DialogStep = "login" | "form" | "chat"

export default function Component() {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<DialogStep>("login")
  const [formValues, setFormValues] = useState<Record<string, string>>({})
  const [userEmail, setUserEmail] = useState<string | null>(null)

  const handleFormComplete = useCallback(
    (values: Record<string, string>) => {
      setFormValues(values)
      setStep("chat")
    },
    []
  )

  const handleOpenChange = useCallback(
    (isOpen: boolean) => {
      setOpen(isOpen)
      if (!isOpen) {
        setStep(userEmail ? "form" : "login")
      }
    },
    [userEmail]
  )

  const handleTriggerClick = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me")
      const data = await res.json().catch(() => null)
      if (res.ok && data?.user?.email) {
        setUserEmail(data.user.email)
        setStep("form")
      } else {
        setUserEmail(null)
        setStep("login")
      }
    } catch {
      setUserEmail(null)
      setStep("login")
    }
  }, [])

  const handleLoginSuccess = useCallback((email: string) => {
    setUserEmail(email)
    setStep("form")
  }, [])

  const handleLogout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    setUserEmail(null)
    setStep("login")
    setFormValues({})
  }, [])

  return (
    <div className="bg-black text-white overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-green-900/20 via-black to-blue-900/20" />

      {/* Hero content */}
      <div className="relative z-10 container mx-auto px-4 py-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left side - Text content */}
          <div className="space-y-8 lg:pr-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-green-500/30 bg-green-500/10 text-green-300 text-sm">
              <Zap className="w-4 h-4" />
              AI智能新能源汽车助手
            </div>

            <div className="space-y-6">
              <h1 className="text-5xl lg:text-7xl font-bold tracking-tight leading-tight">
                发现您的{" "}
                <span className="bg-gradient-to-r from-green-400 via-blue-400 to-teal-400 bg-clip-text text-transparent">
                  理想座驾
                </span>
              </h1>

              <p className="text-xl lg:text-2xl text-gray-300 leading-relaxed max-w-2xl">
                通过我们的AI智能助手，帮助您发现最适合您的新能源汽车。个性化推荐，专业分析，让您的购车决策更加智能高效。
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Dialog.Root open={open} onOpenChange={handleOpenChange}>
                <Dialog.Trigger asChild>
                  <Button
                    size="lg"
                    onClick={handleTriggerClick}
                    className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-8 py-6 text-lg rounded-full group"
                  >
                    开始寻找
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Dialog.Trigger>
                <Dialog.Portal>
                  <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" />
                  <Dialog.Content className="fixed left-1/2 top-1/2 z-50 flex h-[80vh] min-h-[80vh] w-[80vw] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border border-white/10 bg-zinc-950 shadow-2xl focus:outline-none">
                    <Dialog.Title className="sr-only">AI智能选车助手</Dialog.Title>
                    <Dialog.Description className="sr-only">
                      使用聊天助手寻找适合您的新能源车。
                    </Dialog.Description>
                    <div className="flex items-center justify-between border-b border-white/10 bg-zinc-900 px-4 py-2">
                      <div className="max-w-[60%] truncate text-sm text-gray-400">
                        {userEmail ? `已登录：${userEmail}` : "请先登录"}
                      </div>
                      <div className="flex items-center gap-2">
                        {userEmail && (
                          <button
                            type="button"
                            onClick={handleLogout}
                            className="inline-flex h-8 items-center gap-1 rounded-full border border-white/15 bg-black px-3 text-xs text-white transition-colors hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-green-400"
                          >
                            <LogOut className="h-3.5 w-3.5" />
                            退出
                          </button>
                        )}
                      <Dialog.Close asChild>
                        <button
                          type="button"
                          aria-label="关闭"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black text-white transition-colors hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-green-400"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </Dialog.Close>
                      </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-6">
                      {step === "login" && (
                        <LoginForm onSuccess={handleLoginSuccess} />
                      )}
                      {step === "form" && (
                        <DynamicForm onComplete={handleFormComplete} />
                      )}
                      {step === "chat" && <ChatPage formValues={formValues} />}
                    </div>
                  </Dialog.Content>
                </Dialog.Portal>
              </Dialog.Root>

              <Button
                variant="outline"
                size="lg"
                className="border-gray-600 text-white hover:bg-gray-800 px-8 py-6 text-lg rounded-full bg-transparent"
              >
                观看演示
              </Button>
            </div>

            <div className="flex items-center gap-8 pt-8 text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                24/7在线服务
              </div>
              <div>免费咨询</div>
              <div>专业推荐</div>
            </div>
          </div>

          {/* Right side - Animation */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative">
              {/* Glow effect behind the shader */}
              <div className="absolute inset-0 bg-gradient-to-r from-green-500/20 to-blue-500/20 blur-3xl scale-110" />

              {/* Main shader component */}
              <div className="relative">
                <PulsingBorderShader />
              </div>

              {/* Floating elements */}
              <div
                className="absolute -top-4 -right-4 w-3 h-3 bg-green-400 rounded-full animate-bounce"
                style={{ animationDelay: "0s" }}
              />
              <div
                className="absolute top-1/3 -left-6 w-2 h-2 bg-blue-400 rounded-full animate-bounce"
                style={{ animationDelay: "1s" }}
              />
              <div
                className="absolute bottom-1/4 -right-8 w-4 h-4 bg-teal-400 rounded-full animate-bounce"
                style={{ animationDelay: "2s" }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent" />
    </div>
  )
}
