"use client"

import { useCallback, useState } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { Button } from "@/components/ui/button"
import { Car, Mail, MapPin, Phone, X, Zap } from "lucide-react"
import DynamicForm from "@/components/dynamic-form"
import ChatPage from "@/components/chat-page"
import LoginForm from "@/components/login-form"

type DialogStep = "login" | "form" | "chat"

export default function Footer() {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<DialogStep>("login")
  const [formValues, setFormValues] = useState<Record<string, string>>({})
  const [userEmail, setUserEmail] = useState<string | null>(null)

  const handleOpenChange = useCallback(
    (isOpen: boolean) => {
      setOpen(isOpen)
      if (!isOpen) {
        setStep(userEmail ? "form" : "login")
      }
    },
    [userEmail]
  )

  const handleStartClick = useCallback(async () => {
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
    } finally {
      setOpen(true)
    }
  }, [])

  const handleLoginSuccess = useCallback((email: string) => {
    setUserEmail(email)
    setStep("form")
  }, [])

  const handleFormComplete = useCallback((values: Record<string, string>) => {
    setFormValues(values)
    setStep("chat")
  }, [])

  return (
    <footer className="border-t border-zinc-800 bg-black">
      <div className="container mx-auto px-4 py-16">
        <div className="mb-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-r from-green-400 to-blue-400">
                <Car className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">新能源 AI 助手</span>
            </div>
            <p className="leading-relaxed text-zinc-400">
              通过 AI 智能技术，为你提供专业的新能源车购买建议，让每一次选择都更高效。
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">服务项目</h3>
            <ul className="space-y-2 text-zinc-400">
              {["车型推荐", "性价比分析", "充电方案", "政策咨询"].map((item) => (
                <li key={item}>
                  <a href="#" className="transition-colors hover:text-green-400">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">客户支持</h3>
            <ul className="space-y-2 text-zinc-400">
              {["使用指南", "常见问题", "联系客服", "意见反馈"].map((item) => (
                <li key={item}>
                  <a href="#" className="transition-colors hover:text-green-400">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">联系我们</h3>
            <div className="space-y-3 text-zinc-400">
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-green-400" />
                <span>400-888-9999</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-green-400" />
                <span>service@evai.com</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-green-400" />
                <span>北京市朝阳区科技园</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-8 border-t border-zinc-800 pt-12">
          <div className="space-y-6 text-center">
            <h3 className="text-2xl font-bold text-white">准备好找到你的理想新能源车了吗？</h3>
            <p className="mx-auto max-w-2xl text-zinc-400">
              立即开始使用我们的 AI 智能助手，几分钟内获得专业的个性化推荐。
            </p>
            <Button
              size="lg"
              onClick={handleStartClick}
              className="group rounded-full bg-gradient-to-r from-green-600 to-blue-600 px-8 py-6 text-lg text-white hover:from-green-700 hover:to-blue-700"
            >
              <Zap className="mr-2 h-5 w-5" />
              立即开始
            </Button>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-zinc-800 pt-8 md:flex-row">
          <p className="text-sm text-zinc-400">© 2024 新能源 AI 助手. 保留所有权利</p>
          <div className="flex gap-6 text-sm text-zinc-400">
            {["隐私政策", "服务条款", "Cookie 政策"].map((item) => (
              <a key={item} href="#" className="transition-colors hover:text-green-400">
                {item}
              </a>
            ))}
          </div>
        </div>
      </div>

      <Dialog.Root open={open} onOpenChange={handleOpenChange}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 flex h-[80vh] min-h-[80vh] w-[80vw] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border border-white/10 bg-zinc-950 shadow-2xl focus:outline-none">
            <Dialog.Title className="sr-only">AI 智能选车助手</Dialog.Title>
            <Dialog.Description className="sr-only">
              登录后使用 AI Agent 获取新能源车型推荐。
            </Dialog.Description>
            <div className="flex items-center justify-between border-b border-white/10 bg-zinc-900 px-4 py-2">
              <div className="max-w-[60%] truncate text-sm text-zinc-400">
                {userEmail ? `已登录：${userEmail}` : "请先登录"}
              </div>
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
            <div className="flex-1 overflow-y-auto p-6">
              {step === "login" && <LoginForm onSuccess={handleLoginSuccess} />}
              {step === "form" && <DynamicForm onComplete={handleFormComplete} />}
              {step === "chat" && <ChatPage formValues={formValues} />}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </footer>
  )
}
