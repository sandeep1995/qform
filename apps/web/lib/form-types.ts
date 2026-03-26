export type QuestionType = "short_text" | "long_text" | "choice"

export type FormQuestion = {
  id: string
  type: QuestionType
  title: string
  description: string
  required: boolean
  /** Used when type is `choice` */
  options: string[]
}

export type FormDefinition = {
  title: string
  description: string
  questions: FormQuestion[]
}

const STORAGE_KEY = "qform-draft-v1"

export function newQuestionId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `q_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}

export function createQuestion(type: QuestionType): FormQuestion {
  const base = {
    id: newQuestionId(),
    title:
      type === "short_text"
        ? "What’s your answer?"
        : type === "long_text"
          ? "Tell us more"
          : "Pick one option",
    description: "",
    required: true,
    options: type === "choice" ? ["Option A", "Option B", "Option C"] : [],
  }
  return { ...base, type }
}

export const defaultFormDefinition = (): FormDefinition => ({
  title: "Untitled form",
  description: "Made with QForm — one question at a time.",
  questions: [
    createQuestion("short_text"),
    createQuestion("choice"),
    createQuestion("long_text"),
  ],
})

export function loadFormFromStorage(): FormDefinition | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as unknown
    if (!isFormDefinition(parsed)) return null
    return parsed
  } catch {
    return null
  }
}

export function saveFormToStorage(form: FormDefinition): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(form))
  } catch {
    // ignore quota / private mode
  }
}

function isFormDefinition(value: unknown): value is FormDefinition {
  if (!value || typeof value !== "object") return false
  const o = value as Record<string, unknown>
  if (typeof o.title !== "string" || typeof o.description !== "string")
    return false
  if (!Array.isArray(o.questions)) return false
  return o.questions.every(isQuestion)
}

function isQuestion(value: unknown): value is FormQuestion {
  if (!value || typeof value !== "object") return false
  const q = value as Record<string, unknown>
  return (
    typeof q.id === "string" &&
    (q.type === "short_text" ||
      q.type === "long_text" ||
      q.type === "choice") &&
    typeof q.title === "string" &&
    typeof q.description === "string" &&
    typeof q.required === "boolean" &&
    Array.isArray(q.options) &&
    q.options.every((x) => typeof x === "string")
  )
}
