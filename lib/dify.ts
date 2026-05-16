export interface BaseField {
  label: string
  variable: string
  required: boolean
  default: string
}

export type FormFieldType = "text-input" | "paragraph-input" | "select" | "number"

export interface UserInputFormField {
  type: FormFieldType
  label: string
  variable: string
  required: boolean
  default: string
  options?: string[]
}

// Raw API response format from Dify
type RawBaseField = BaseField & { options?: string[] }

type RawFormField =
  | { "text-input": RawBaseField }
  | { "paragraph-input": RawBaseField }
  | { select: RawBaseField }
  | { number: RawBaseField }

export interface DifyRawParametersResponse {
  user_input_form: RawFormField[]
  opening_statement?: string
  suggested_questions?: string[]
}

export interface DifyParametersResponse {
  user_input_form: UserInputFormField[]
  opening_statement?: string
  suggested_questions?: string[]
}

const FIELD_TYPE_KEYS: FormFieldType[] = ["text-input", "paragraph-input", "select", "number"]

export function parseUserInputForm(rawForm: RawFormField[]): UserInputFormField[] {
  return rawForm
    .filter((item) => {
      const keys = Object.keys(item) as string[]
      return keys.some((k) => FIELD_TYPE_KEYS.includes(k as FormFieldType))
    })
    .map((item) => {
      const typeKey = (Object.keys(item) as string[]).find((k) =>
        FIELD_TYPE_KEYS.includes(k as FormFieldType)
      ) as FormFieldType

      const raw = (item as Record<string, RawBaseField>)[typeKey]
      const result: UserInputFormField = {
        type: typeKey,
        label: raw.label,
        variable: raw.variable,
        required: raw.required,
        default: raw.default ?? "",
      }
      if (typeKey === "select" && raw.options) {
        result.options = raw.options
      }
      return result
    })
}

export const LOCAL_STORAGE_KEY = "ev_agent_form_data"

export interface FormDataRecord {
  [variable: string]: string
}

export function saveFormDataLocally(data: FormDataRecord): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data))
  } catch {
    // ignore
  }
}

export function loadFormDataFromLocal(): FormDataRecord | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as FormDataRecord
  } catch {
    return null
  }
}

export function clearFormDataLocal(): void {
  if (typeof window === "undefined") return
  try {
    localStorage.removeItem(LOCAL_STORAGE_KEY)
  } catch {
    // ignore
  }
}

export async function fetchDifyParameters(): Promise<DifyParametersResponse> {
  const res = await fetch("/api/dify/parameters?user=guest")
  if (!res.ok) {
    throw new Error("获取表单配置失败")
  }
  const raw: DifyRawParametersResponse = await res.json()
  return {
    opening_statement: raw.opening_statement,
    suggested_questions: raw.suggested_questions,
    user_input_form: parseUserInputForm(raw.user_input_form),
  }
}
