"use client"

import * as React from "react"
import {
  IconChevronDown,
  IconChevronUp,
  IconEye,
  IconForms,
  IconLayoutSidebar,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react"

import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Separator } from "@workspace/ui/components/separator"
import { Switch } from "@workspace/ui/components/switch"
import { Textarea } from "@workspace/ui/components/textarea"
import { cn } from "@workspace/ui/lib/utils"

import {
  createQuestion,
  defaultFormDefinition,
  loadFormFromStorage,
  type FormDefinition,
  type FormQuestion,
  type QuestionType,
  saveFormToStorage,
} from "@/lib/form-types"

import { FormFill } from "./form-fill"

const TYPE_LABELS: Record<QuestionType, string> = {
  short_text: "Short text",
  long_text: "Long text",
  choice: "Multiple choice",
}

export function FormBuilderApp() {
  const [hydrated, setHydrated] = React.useState(false)
  const [form, setForm] = React.useState<FormDefinition>(defaultFormDefinition)
  const [selectedId, setSelectedId] = React.useState<string | null>(null)
  const [mode, setMode] = React.useState<"edit" | "preview">("edit")

  React.useEffect(() => {
    const stored = loadFormFromStorage()
    if (stored) {
      setForm(stored)
      setSelectedId(stored.questions[0]?.id ?? null)
    } else {
      const initial = defaultFormDefinition()
      setForm(initial)
      setSelectedId(initial.questions[0]?.id ?? null)
    }
    setHydrated(true)
  }, [])

  React.useEffect(() => {
    if (!hydrated) return
    saveFormToStorage(form)
  }, [form, hydrated])

  const selected =
    form.questions.find((q) => q.id === selectedId) ?? form.questions[0] ?? null

  React.useEffect(() => {
    if (selectedId && form.questions.some((q) => q.id === selectedId)) return
    setSelectedId(form.questions[0]?.id ?? null)
  }, [form.questions, selectedId])

  const addQuestion = (type: QuestionType) => {
    const q = createQuestion(type)
    setForm((f) => ({ ...f, questions: [...f.questions, q] }))
    setSelectedId(q.id)
  }

  const removeQuestion = (id: string) => {
    setForm((f) => ({
      ...f,
      questions: f.questions.filter((q) => q.id !== id),
    }))
  }

  const moveQuestion = (id: string, dir: -1 | 1) => {
    setForm((f) => {
      const i = f.questions.findIndex((q) => q.id === id)
      const j = i + dir
      if (i < 0 || j < 0 || j >= f.questions.length) return f
      const copy = [...f.questions]
      const tmp = copy[i]
      const swap = copy[j]
      if (!tmp || !swap) return f
      copy[i] = swap
      copy[j] = tmp
      return { ...f, questions: copy }
    })
  }

  const updateQuestion = (id: string, patch: Partial<FormQuestion>) => {
    setForm((f) => ({
      ...f,
      questions: f.questions.map((q) =>
        q.id === id ? { ...q, ...patch } : q
      ),
    }))
  }

  const resetDraft = () => {
    const initial = defaultFormDefinition()
    setForm(initial)
    setSelectedId(initial.questions[0]?.id ?? null)
    setMode("edit")
  }

  if (!hydrated) {
    return (
      <div className="bg-background flex min-h-svh items-center justify-center">
        <p className="text-muted-foreground text-sm">Loading builder…</p>
      </div>
    )
  }

  if (mode === "preview") {
    return <FormFill form={form} onBack={() => setMode("edit")} />
  }

  return (
    <div className="bg-background text-foreground min-h-svh">
      <header className="border-border/80 sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
              <IconForms className="size-5" />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <Input
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, title: e.target.value }))
                }
                className="h-9 border-transparent bg-transparent px-0 text-lg font-semibold shadow-none focus-visible:ring-0 md:text-xl"
                placeholder="Form title"
              />
              <p className="text-muted-foreground text-xs md:text-sm">
                Typeform-style flow · saved in this browser
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={resetDraft}
            >
              Reset demo
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => setMode("preview")}
            >
              <IconEye className="size-4" />
              Preview
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-[minmax(0,300px)_1fr] md:px-8">
        <aside className="space-y-4">
          <div className="text-muted-foreground flex items-center gap-2 text-xs font-semibold tracking-wide uppercase">
            <IconLayoutSidebar className="size-4" />
            Questions
          </div>
          <ul className="space-y-2">
            {form.questions.map((q, index) => (
              <li key={q.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(q.id)}
                  className={cn(
                    "border-border hover:border-primary/30 w-full rounded-xl border px-3 py-3 text-left transition-colors",
                    selectedId === q.id &&
                      "border-primary ring-primary/15 bg-primary/5 ring-2"
                  )}
                >
                  <p className="truncate text-sm font-medium">{q.title}</p>
                  <p className="text-muted-foreground mt-0.5 text-xs">
                    {TYPE_LABELS[q.type]} · {index + 1}
                  </p>
                </button>
              </li>
            ))}
          </ul>
          <Separator />
          <div className="space-y-2">
            <p className="text-muted-foreground text-xs font-medium">
              Add block
            </p>
            <div className="flex flex-col gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="justify-start"
                onClick={() => addQuestion("short_text")}
              >
                <IconPlus className="size-4" />
                Short text
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="justify-start"
                onClick={() => addQuestion("long_text")}
              >
                <IconPlus className="size-4" />
                Long text
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="justify-start"
                onClick={() => addQuestion("choice")}
              >
                <IconPlus className="size-4" />
                Multiple choice
              </Button>
            </div>
          </div>
        </aside>

        <section className="min-w-0 space-y-6">
          <div className="space-y-2">
            <h2 className="text-lg font-semibold tracking-tight">
              Form intro
            </h2>
            <Textarea
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              placeholder="Shown on the first screen before questions…"
              rows={3}
              className="resize-none"
            />
          </div>

          {selected ? (
            <div className="border-border space-y-6 rounded-2xl border p-5 md:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    Editing
                  </p>
                  <p className="mt-1 font-medium">{TYPE_LABELS[selected.type]}</p>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Move up"
                    onClick={() => moveQuestion(selected.id, -1)}
                    disabled={
                      form.questions.findIndex((q) => q.id === selected.id) <=
                      0
                    }
                  >
                    <IconChevronUp className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Move down"
                    onClick={() => moveQuestion(selected.id, 1)}
                    disabled={
                      form.questions.findIndex((q) => q.id === selected.id) >=
                      form.questions.length - 1
                    }
                  >
                    <IconChevronDown className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="text-destructive hover:text-destructive"
                    aria-label="Delete question"
                    onClick={() => removeQuestion(selected.id)}
                  >
                    <IconTrash className="size-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="q-title">
                    Question
                  </label>
                  <Textarea
                    id="q-title"
                    value={selected.title}
                    onChange={(e) =>
                      updateQuestion(selected.id, { title: e.target.value })
                    }
                    rows={2}
                    className="min-h-0 resize-y text-base"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="q-desc">
                    Helper text
                  </label>
                  <Textarea
                    id="q-desc"
                    value={selected.description}
                    onChange={(e) =>
                      updateQuestion(selected.id, {
                        description: e.target.value,
                      })
                    }
                    placeholder="Optional context under the title"
                    rows={2}
                    className="resize-y"
                  />
                </div>
                <div className="flex items-center justify-between gap-3 rounded-lg border border-dashed px-3 py-2">
                  <span className="text-sm font-medium">Required</span>
                  <Switch
                    checked={selected.required}
                    onCheckedChange={(checked) =>
                      updateQuestion(selected.id, { required: checked })
                    }
                  />
                </div>

                {selected.type === "choice" && (
                  <div className="space-y-3">
                    <p className="text-sm font-medium">Options</p>
                    <ul className="space-y-2">
                      {selected.options.map((opt, i) => (
                        <li key={i} className="flex gap-2">
                          <Input
                            value={opt}
                            onChange={(e) => {
                              const next = [...selected.options]
                              next[i] = e.target.value
                              updateQuestion(selected.id, { options: next })
                            }}
                            placeholder={`Option ${i + 1}`}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="icon-sm"
                            aria-label="Remove option"
                            onClick={() => {
                              const next = selected.options.filter(
                                (_, j) => j !== i
                              )
                              updateQuestion(selected.id, {
                                options: next.length ? next : ["Option"],
                              })
                            }}
                          >
                            <IconTrash className="size-4" />
                          </Button>
                        </li>
                      ))}
                    </ul>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        updateQuestion(selected.id, {
                          options: [
                            ...selected.options,
                            `Option ${selected.options.length + 1}`,
                          ],
                        })
                      }
                    >
                      <IconPlus className="size-4" />
                      Add option
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">
              Add a question to get started.
            </p>
          )}
        </section>
      </div>
    </div>
  )
}
