"use client"

import * as React from "react"
import {
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
} from "@tabler/icons-react"

import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Progress } from "@workspace/ui/components/progress"
import { RadioGroup, RadioGroupItem } from "@workspace/ui/components/radio-group"
import { Textarea } from "@workspace/ui/components/textarea"
import { cn } from "@workspace/ui/lib/utils"

import type { FormDefinition, FormQuestion } from "@/lib/form-types"

type Answers = Record<string, string>

type FormFillProps = {
  form: FormDefinition
  onBack: () => void
}

export function FormFill({ form, onBack }: FormFillProps) {
  const [step, setStep] = React.useState(0)
  const [answers, setAnswers] = React.useState<Answers>({})
  const [direction, setDirection] = React.useState<"forward" | "back">("forward")

  const totalInnerSteps = 1 + form.questions.length + 1
  const progressPct =
    totalInnerSteps <= 1
      ? 100
      : Math.min(100, Math.round((step / (totalInnerSteps - 1)) * 100))

  const setAnswer = React.useCallback((id: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [id]: value }))
  }, [])

  const goNext = React.useCallback(() => {
    setDirection("forward")
    setStep((s) => Math.min(s + 1, totalInnerSteps - 1))
  }, [totalInnerSteps])

  const goPrev = React.useCallback(() => {
    setDirection("back")
    setStep((s) => Math.max(0, s - 1))
  }, [])

  const canAdvanceFromCurrent = React.useMemo(() => {
    if (step === 0) return true
    if (step >= 1 && step <= form.questions.length) {
      const q = form.questions[step - 1]
      if (!q) return true
      if (!q.required) return true
      const v = (answers[q.id] ?? "").trim()
      if (q.type === "choice") return v.length > 0
      return v.length > 0
    }
    return false
  }, [answers, form.questions, step])

  const handleContinue = React.useCallback(() => {
    if (!canAdvanceFromCurrent) return
    goNext()
  }, [canAdvanceFromCurrent, goNext])

  const activeQuestion: FormQuestion | undefined =
    step >= 1 && step <= form.questions.length
      ? form.questions[step - 1]
      : undefined

  return (
    <div className="bg-background text-foreground flex min-h-svh flex-col">
      <header className="border-border/60 flex items-center gap-3 border-b px-4 py-3 md:px-8">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-muted-foreground -ml-1"
          onClick={onBack}
        >
          <IconArrowLeft className="size-4" />
          Exit preview
        </Button>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5 pr-2">
          <Progress value={progressPct} className="h-1" />
          <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            {step === 0
              ? "Intro"
              : step <= form.questions.length
                ? `Question ${step} of ${form.questions.length}`
                : "Done"}
          </p>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-12 md:px-8">
        <div
          key={step}
          className={cn(
            "w-full max-w-xl animate-in fade-in-0 duration-300",
            direction === "forward"
              ? "slide-in-from-bottom-2"
              : "slide-in-from-top-2"
          )}
        >
          {step === 0 && (
            <IntroSlide
              title={form.title}
              description={form.description}
              onStart={handleContinue}
            />
          )}
          {activeQuestion ? (
            <QuestionSlide
              question={activeQuestion}
              value={answers[activeQuestion.id] ?? ""}
              onChange={(v) => setAnswer(activeQuestion.id, v)}
              onContinue={handleContinue}
              onChoiceSelect={(v) => {
                setAnswer(activeQuestion.id, v)
                window.setTimeout(() => {
                  setDirection("forward")
                  setStep((s) => Math.min(s + 1, totalInnerSteps - 1))
                }, 180)
              }}
              canContinue={canAdvanceFromCurrent}
            />
          ) : null}
          {step === form.questions.length + 1 && (
            <EndSlide answers={answers} form={form} onRestart={() => {
              setAnswers({})
              setStep(0)
            }} />
          )}
        </div>
      </main>

      {step > 0 && step <= form.questions.length && (
        <footer className="border-border/60 flex items-center justify-between gap-3 border-t px-4 py-4 md:px-8">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={goPrev}
            disabled={step <= 0}
          >
            <IconArrowLeft className="size-4" />
            Back
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleContinue}
            disabled={!canAdvanceFromCurrent}
          >
            Continue
            <IconArrowRight className="size-4" />
          </Button>
        </footer>
      )}
    </div>
  )
}

function IntroSlide({
  title,
  description,
  onStart,
}: {
  title: string
  description: string
  onStart: () => void
}) {
  return (
    <div className="flex flex-col gap-8">
      <div className="space-y-3">
        <h1 className="text-3xl leading-tight font-semibold tracking-tight md:text-4xl">
          {title || "Untitled form"}
        </h1>
        {description ? (
          <p className="text-muted-foreground text-lg leading-relaxed">
            {description}
          </p>
        ) : null}
      </div>
      <div>
        <Button
          type="button"
          size="lg"
          className="rounded-full px-8"
          onClick={onStart}
        >
          Start
        </Button>
      </div>
    </div>
  )
}

function QuestionSlide({
  question,
  value,
  onChange,
  onContinue,
  onChoiceSelect,
  canContinue,
}: {
  question: FormQuestion
  value: string
  onChange: (v: string) => void
  onContinue: () => void
  onChoiceSelect: (v: string) => void
  canContinue: boolean
}) {
  const focusId = `qfield-${question.id}`
  React.useEffect(() => {
    if (question.type === "choice") return
    const t = window.setTimeout(() => {
      document.getElementById(focusId)?.focus()
    }, 200)
    return () => window.clearTimeout(t)
  }, [focusId, question.type])

  return (
    <div className="flex flex-col gap-12 md:gap-16">
      <div className="space-y-3">
        <h2 className="text-2xl leading-snug font-semibold tracking-tight md:text-3xl">
          {question.title}
          {question.required ? (
            <span className="text-destructive ml-1 text-xl">*</span>
          ) : null}
        </h2>
        {question.description ? (
          <p className="text-muted-foreground text-base leading-relaxed">
            {question.description}
          </p>
        ) : null}
      </div>

      {question.type === "short_text" && (
        <Input
          id={focusId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Type your answer here…"
          className="h-12 rounded-lg border-0 border-b border-transparent bg-muted/40 px-4 text-lg shadow-none focus-visible:ring-0 md:px-5 md:text-xl dark:bg-muted/25"
          onKeyDown={(e) => {
            if (e.key === "Enter" && canContinue) {
              e.preventDefault()
              onContinue()
            }
          }}
        />
      )}

      {question.type === "long_text" && (
        <Textarea
          id={focusId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Write as much as you need…"
          rows={5}
          className="min-h-32 rounded-xl text-base md:text-lg"
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && canContinue) {
              e.preventDefault()
              onContinue()
            }
          }}
        />
      )}

      {question.type === "long_text" ? (
        <p className="text-muted-foreground text-xs">
          Press <kbd className="bg-muted rounded px-1 py-0.5 font-mono text-[10px]">⌘</kbd>{" "}
          +{" "}
          <kbd className="bg-muted rounded px-1 py-0.5 font-mono text-[10px]">Enter</kbd>{" "}
          to continue
        </p>
      ) : null}

      {question.type === "choice" && (
        <RadioGroup
          value={value}
          onValueChange={(v) => {
            onChange(v)
            onChoiceSelect(v)
          }}
          className="gap-3"
        >
          {question.options.map((opt, i) => (
            <label
              key={`${question.id}-${i}`}
              className={cn(
                "border-border hover:border-primary/40 flex cursor-pointer items-start gap-3 rounded-xl border bg-card p-4 transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50",
                value === opt && "border-primary ring-primary/20 ring-2"
              )}
            >
              <RadioGroupItem value={opt} id={`${question.id}-opt-${i}`} className="mt-0.5" />
              <span className="text-base leading-snug font-medium">{opt}</span>
            </label>
          ))}
        </RadioGroup>
      )}
    </div>
  )
}

function EndSlide({
  form,
  answers,
  onRestart,
}: {
  form: FormDefinition
  answers: Answers
  onRestart: () => void
}) {
  return (
    <div className="flex flex-col items-start gap-8">
      <div className="bg-primary/10 text-primary flex size-14 items-center justify-center rounded-full">
        <IconCheck className="size-8 stroke-[1.5]" />
      </div>
      <div className="space-y-3">
        <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Thanks — you&apos;re all set
        </h2>
        <p className="text-muted-foreground text-base leading-relaxed">
          This is a preview. In a real app you&apos;d send responses to your backend.
        </p>
      </div>
      <dl className="border-border/80 bg-muted/30 w-full space-y-4 rounded-xl border p-5">
        {form.questions.map((q) => (
          <div key={q.id}>
            <dt className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
              {q.title}
            </dt>
            <dd className="mt-1 text-sm font-medium">
              {(answers[q.id] ?? "").trim() || "—"}
            </dd>
          </div>
        ))}
      </dl>
      <Button type="button" variant="outline" onClick={onRestart}>
        Answer again
      </Button>
    </div>
  )
}
