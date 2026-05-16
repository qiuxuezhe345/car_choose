"use client"

import { useCallback, useEffect, useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import {
  DifyParametersResponse,
  UserInputFormField,
  loadFormDataFromLocal,
  saveFormDataLocally,
  fetchDifyParameters,
} from "@/lib/dify"

interface FieldValues {
  [variable: string]: string
}

interface ValidationIssue {
  label: string
}

interface DynamicFormProps {
  onComplete: (values: FieldValues) => void
}

export default function DynamicForm({ onComplete }: DynamicFormProps) {
  const [params, setParams] = useState<DifyParametersResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [values, setValues] = useState<FieldValues>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [error, setError] = useState<string | null>(null)

  const loadParameters = useCallback(async () => {
    try {
      const data = await fetchDifyParameters()
      setParams(data)

      const saved = loadFormDataFromLocal()
      // Initialize form values from params defaults + localStorage
      const initial: FieldValues = {}
      for (const field of data.user_input_form) {
        const savedVal = saved?.[field.variable]
        initial[field.variable] = savedVal ?? field.default ?? ""
      }
      setValues(initial)
    } catch {
      setError("获取表单配置失败，请稍后重试")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadParameters()
  }, [loadParameters])

  const handleFieldChange = useCallback(
    (variable: string, value: string) => {
      setValues((prev) => {
        const next = { ...prev, [variable]: value }
        saveFormDataLocally(next)
        return next
      })
      setTouched((prev) => ({ ...prev, [variable]: true }))
    },
    []
  )

  const handleBlur = useCallback((variable: string) => {
    setTouched((prev) => ({ ...prev, [variable]: true }))
  }, [])

  const handleSubmit = useCallback(() => {
    if (!params) return

    // Mark all fields as touched
    const allTouched: Record<string, boolean> = {}
    for (const field of params.user_input_form) {
      allTouched[field.variable] = true
    }
    setTouched(allTouched)

    // Find missing required fields
    const issues: ValidationIssue[] = []
    for (const field of params.user_input_form) {
      if (field.required && !values[field.variable]?.trim()) {
        issues.push({ label: field.label })
      }
    }

    if (issues.length > 0) {
      setError(`请完整填写必填项：${issues.map((i) => i.label).join("、")}`)
      return
    }

    setError(null)
    saveFormDataLocally(values)
    onComplete(values)
  }, [params, values, onComplete])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-green-400 border-t-transparent" />
      </div>
    )
  }

  if (error && !params) {
    return (
      <div className="flex items-center justify-center py-12 text-red-400">
        <p>{error}</p>
      </div>
    )
  }

  if (!params) return null

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h3 className="text-xl font-semibold text-white">告诉我你心仪的车？</h3>
        {params.opening_statement && (
          <p className="text-sm text-gray-400">{params.opening_statement}</p>
        )}
      </div>

      <div className="space-y-4">
        {params.user_input_form.map((field) => (
          <FormFieldField
            key={field.variable}
            field={field}
            value={values[field.variable] ?? ""}
            onChange={handleFieldChange}
            onBlur={handleBlur}
            hasError={touched[field.variable] && !values[field.variable]?.trim() && field.required}
          />
        ))}
      </div>

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 rounded-md px-3 py-2">
          {error}
        </p>
      )}

      <Button
        onClick={handleSubmit}
        className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white py-6 rounded-full"
      >
        开始选车
      </Button>
    </div>
  )
}

interface FormFieldFieldProps {
  field: UserInputFormField
  value: string
  onChange: (variable: string, value: string) => void
  onBlur: (variable: string) => void
  hasError: boolean
}

function FormFieldField({
  field,
  value,
  onChange,
  onBlur,
  hasError,
}: FormFieldFieldProps) {
  return (
    <div className="space-y-2">
      <Label className="text-white flex items-center gap-1">
        {field.label}
        {field.required && <span className="text-red-400">*</span>}
      </Label>

      {field.type === "text-input" && (
        <Input
          className="border-white/10 bg-white/5 text-white placeholder:text-gray-500 focus:border-green-500 focus:ring-green-500/20"
          value={value}
          onChange={(e) => onChange(field.variable, e.target.value)}
          onBlur={() => onBlur(field.variable)}
          placeholder={`请输入${field.label}`}
        />
      )}

      {field.type === "paragraph-input" && (
        <Textarea
          className="border-white/10 bg-white/5 text-white placeholder:text-gray-500 focus:border-green-500 focus:ring-green-500/20"
          value={value}
          onChange={(e) => onChange(field.variable, e.target.value)}
          onBlur={() => onBlur(field.variable)}
          placeholder={`请输入${field.label}`}
          rows={3}
        />
      )}

      {field.type === "select" && (
        <Select
          value={value}
          onValueChange={(v) => onChange(field.variable, v)}
        >
          <SelectTrigger className="border-white/10 bg-white/5 text-white placeholder:text-gray-500 focus:ring-green-500/20">
            <SelectValue placeholder={`请选择${field.label}`} />
          </SelectTrigger>
          <SelectContent className="bg-zinc-900 border-white/10">
            {(field.options ?? []).map((option) => (
              <SelectItem key={option} value={option} className="text-white focus:bg-white/10">
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {field.type === "number" && (
        <Input
          type="number"
          className="border-white/10 bg-white/5 text-white placeholder:text-gray-500 focus:border-green-500 focus:ring-green-500/20"
          value={value}
          onChange={(e) => onChange(field.variable, e.target.value)}
          onBlur={() => onBlur(field.variable)}
          placeholder={`请输入${field.label}`}
        />
      )}

      {hasError && (
        <p className="text-xs text-red-400">{field.label}为必填项</p>
      )}
    </div>
  )
}
