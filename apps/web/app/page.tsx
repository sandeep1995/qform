import Link from "next/link"
import { IconArrowRight, IconForms } from "@tabler/icons-react"

import { Button } from "@workspace/ui/components/button"

export default function Page() {
  return (
    <div className="from-background via-background to-primary/5 flex min-h-svh flex-col bg-gradient-to-b">
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-16">
        <div className="bg-primary/10 text-primary mb-6 inline-flex size-14 items-center justify-center rounded-2xl">
          <IconForms className="size-7" />
        </div>
        <h1 className="text-foreground text-4xl font-semibold tracking-tight md:text-5xl">
          QForm
        </h1>
        <p className="text-muted-foreground mt-4 max-w-lg text-lg leading-relaxed">
          Build simple, conversational forms—one question at a time—then
          preview the flow your respondents will see.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Button asChild size="lg" className="rounded-full px-8">
            <Link href="/builder">
              Open form builder
              <IconArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
        <p className="text-muted-foreground mt-12 text-xs font-mono">
          Press <kbd className="bg-muted rounded px-1.5 py-0.5">d</kbd> for
          dark mode
        </p>
      </div>
    </div>
  )
}
