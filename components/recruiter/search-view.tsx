"use client"

import * as React from "react"
import Link from "next/link"
import { BookmarkPlusIcon, EyeOffIcon, RotateCcwIcon, SearchIcon, SlidersHorizontalIcon, SparklesIcon } from "lucide-react"
import { toast } from "sonner"
import { Avatar, noticeText } from "@/components/brand/profile-card"
import { ChoiceCards } from "@/components/brand/choice-card"
import { Field, FieldGroup } from "@/components/onboarding/field"
import { LocationPicker } from "@/components/onboarding/location-picker"
import { PayInput } from "@/components/onboarding/pay-input"
import { TagPicker } from "@/components/onboarding/tag-picker"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { skills as allSkills } from "@/data/skills"
import { functionLabels, noticeOptions } from "@/lib/format-labels"
import { badgeLabels } from "@/lib/matching"
import { defaultFilters, searchPool, type PoolResult } from "@/lib/recruiter"
import { ME_RECRUITER, useRecruiterStore } from "@/lib/store/recruiter"
import { cn } from "@/lib/utils"
import type { JobFunction, NoticeDays } from "@/types/profile"
import type { RecruiterFilters } from "@/types/recruiter"
import { useRecruiterNow } from "./recruiter-frame"
import { usePool } from "./use-pool"

const fnOptions = (Object.keys(functionLabels) as JobFunction[]).map((value) => ({ value, label: functionLabels[value] }))
const YEARS = Array.from({ length: 31 }, (_, i) => i)

/** How many filters differ from the defaults (for the phone "Filters" button). */
function activeCount(f: RecruiterFilters) {
  let n = 0
  if (f.functions.length) n++
  if (f.skills.length) n++
  if (f.locations.length) n++
  if (f.experience.min !== defaultFilters.experience.min || f.experience.max !== defaultFilters.experience.max) n++
  if (f.budgetMax !== undefined) n++
  if (f.maxNoticeDays !== defaultFilters.maxNoticeDays) n++
  return n
}

export function SearchView() {
  const now = useRecruiterNow()
  const pool = usePool(now)
  const { company, filters, setFilters, resetFilters, unlocks, saveSearch } = useRecruiterStore()
  const [sheet, setSheet] = React.useState(false)
  const [saving, setSaving] = React.useState(false)

  const { results, hiddenByWishes } = React.useMemo(
    () => searchPool(pool, filters, company!, now, ME_RECRUITER),
    [pool, filters, company, now]
  )
  const unlockedIds = new Set(unlocks.map((u) => u.candidateId))
  const n = activeCount(filters)

  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-lime">Search</p>
          <h1 className="mt-2 font-display text-h1">Find people who want the role.</h1>
          <p className="mt-2 max-w-prose text-fg-soft">
            Everyone here was reviewed and verified. You only see people whose wishes {company?.name} meets.
          </p>
        </div>
      </header>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-fg-muted" />
          <Input
            aria-label="Search by role, skill or company"
            placeholder="Role, skill or company, e.g. backend payments"
            value={filters.query}
            onChange={(e) => setFilters({ query: e.target.value })}
            className="h-11 pl-10"
          />
        </div>
        <Button variant="outline" className="h-11 lg:hidden" onClick={() => setSheet(true)}>
          <SlidersHorizontalIcon /> Filters{n ? ` · ${n}` : ""}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[18rem_1fr] lg:items-start">
        <aside className="panel sticky top-6 hidden rounded-2xl p-5 lg:block" aria-label="Filters">
          <Filters />
        </aside>

        <section aria-labelledby="results-h" className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="results-h" className="text-sm text-fg-soft" aria-live="polite">
              <span className="font-display text-xl text-fg tabular-nums">{results.length}</span>{" "}
              {results.length === 1 ? "person matches" : "people match"} both ways
            </h2>
            <div className="flex gap-2">
              {n > 0 && (
                <Button variant="ghost" size="sm" onClick={resetFilters}>
                  <RotateCcwIcon /> Reset
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={() => setSaving(true)}>
                <BookmarkPlusIcon /> Save search
              </Button>
            </div>
          </div>
          {hiddenByWishes > 0 && (
            <p className="mt-2 flex items-start gap-2 text-sm text-fg-muted">
              <EyeOffIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
              {hiddenByWishes} more fit your filters but asked for a different kind of company, budget or location.
            </p>
          )}

          {results.length === 0 ? (
            <div className="panel mt-5 rounded-2xl border-dashed px-6 py-12 text-center">
              <p className="font-display text-h3">No one matches both ways yet.</p>
              <p className="mx-auto mt-2 max-w-sm text-fg-muted">
                Try fewer skills, more locations or a higher budget. Save the search and we’ll count new matches for you.
              </p>
            </div>
          ) : (
            <ul className="mt-5 grid gap-3 xl:grid-cols-2">
              {results.map((r) => (
                <li key={r.record.id}>
                  <ResultCard result={r} unlocked={unlockedIds.has(r.record.id)} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <Sheet open={sheet} onOpenChange={setSheet}>
        <SheetContent side="bottom" className="max-h-[88dvh] overflow-y-auto rounded-t-[20px]">
          <SheetHeader>
            <SheetTitle className="font-display text-h3">Filters</SheetTitle>
            <SheetDescription>{results.length} match both ways.</SheetDescription>
          </SheetHeader>
          <div className="px-4 pb-6">
            <Filters />
            <Button className="mt-6 w-full" size="lg" onClick={() => setSheet(false)}>
              Show {results.length} {results.length === 1 ? "person" : "people"}
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <SaveDialog
        open={saving}
        onOpenChange={setSaving}
        onSave={(label) => {
          saveSearch(label, results.map((r) => r.record.id))
          toast(`Saved “${label}”. We’ll count new matches for you.`)
        }}
        suggestion={filters.query || (filters.functions[0] ? functionLabels[filters.functions[0]] : "My search")}
      />
    </div>
  )
}

function Filters() {
  const { filters, setFilters } = useRecruiterStore()
  return (
    <div className="grid gap-6">
      <FieldGroup label="Function">
        <ChoiceCards
          type="multiple"
          layout="chips"
          aria-label="Function"
          value={filters.functions}
          onValueChange={(v) => setFilters({ functions: v as JobFunction[] })}
          options={fnOptions}
        />
      </FieldGroup>
      <Field label="Skills" hint="Anyone with at least one. More matches rank higher.">
        {(p) => (
          <TagPicker
            {...p}
            value={filters.skills}
            onValueChange={(skills) => setFilters({ skills })}
            options={allSkills}
            max={8}
            itemLabel="skill"
            placeholder="Add a skill"
          />
        )}
      </Field>
      <Field label="Locations" hint="Leave empty for anywhere.">
        {(p) => <LocationPicker {...p} value={filters.locations} onValueChange={(locations) => setFilters({ locations })} />}
      </Field>
      <FieldGroup label="Experience">
        <div className="grid grid-cols-2 gap-2">
          {(["min", "max"] as const).map((k) => (
            <Select
              key={k}
              value={String(filters.experience[k])}
              onValueChange={(v) => setFilters({ experience: { ...filters.experience, [k]: Number(v) } })}
            >
              <SelectTrigger aria-label={k === "min" ? "Minimum years" : "Maximum years"}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {YEARS.map((y) => (
                  <SelectItem key={y} value={String(y)} disabled={k === "min" ? y > filters.experience.max : y < filters.experience.min}>
                    {k === "min" ? `From ${y} yrs` : y === 30 ? "No limit" : `To ${y} yrs`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ))}
        </div>
      </FieldGroup>
      <Field label="Budget, fixed pay" hint="The most the role can pay. Candidates whose minimum is above it stay hidden.">
        {(p) => <PayInput {...p} value={filters.budgetMax} onValueChange={(budgetMax) => setFilters({ budgetMax })} />}
      </Field>
      <Field label="Notice period">
        {(p) => (
          <Select value={String(filters.maxNoticeDays)} onValueChange={(v) => setFilters({ maxNoticeDays: Number(v) as NoticeDays })}>
            <SelectTrigger id={p.id}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {noticeOptions.map((o) => (
                <SelectItem key={o.value} value={String(o.value)}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </Field>
    </div>
  )
}

export function ResultCard({ result, unlocked }: { result: PoolResult; unlocked: boolean }) {
  const { card, skillHits, why } = result
  const hits = new Set(skillHits.map((s) => s.toLowerCase()))
  return (
    <Link
      href={`/r/candidates/${card.candidateId}`}
      className="panel group flex h-full flex-col rounded-2xl p-5 outline-none transition-colors hover:border-hairline-strong hover:bg-elevated/60 focus-visible:ring-3 focus-visible:ring-ring/30"
    >
      <div className="flex items-start gap-3">
        <Avatar name={card.name} className="size-11 text-sm" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <p className="truncate font-semibold">
              {card.name}
              {card.candidateId === "me" && <span className="ml-2 text-xs font-medium text-lime">You, from the candidate side</span>}
            </p>
            {unlocked ? (
              <span className="shrink-0 rounded-full bg-positive/10 px-2 py-0.5 text-xs font-medium text-positive">Unlocked</span>
            ) : card.status === "active" ? (
              <span className="shrink-0 rounded-full bg-lime/10 px-2 py-0.5 text-xs font-medium text-lime">Actively looking</span>
            ) : null}
          </div>
          <p className="truncate text-sm text-fg-soft">
            {card.headline}
            {card.employer && ` at ${card.employer}`}
          </p>
          <p className="truncate text-xs text-fg-muted">
            {card.experienceYears === 0 ? "Under 1 yr" : card.experienceYears === 1 ? "1 yr" : `${card.experienceYears ?? "–"} yrs`} · {card.cities.join(", ")}
          </p>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-xl bg-white/[0.03] px-3 py-2">
          <dt className="text-xs text-fg-muted">Expects</dt>
          <dd className="font-semibold">
            {card.payBand && card.payBandVisible ? `₹${card.payBand.min}–${card.payBand.max} L` : "On unlock"}
          </dd>
        </div>
        <div className="rounded-xl bg-white/[0.03] px-3 py-2">
          <dt className="text-xs text-fg-muted">Notice</dt>
          <dd className="font-semibold">{noticeText(card.notice)}</dd>
        </div>
      </dl>

      <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Skills">
        {card.skills.slice(0, 6).map((s) => (
          <li
            key={s}
            className={cn(
              "rounded-full border px-2 py-0.5 text-xs",
              hits.has(s.toLowerCase()) ? "border-lime/50 bg-lime/10 text-lime" : "border-hairline text-fg-soft"
            )}
          >
            {s}
          </li>
        ))}
      </ul>

      {why.length > 0 && (
        <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-fg-muted">
          <SparklesIcon aria-hidden className="mt-0.5 size-3.5 shrink-0 text-lime" />
          {why.join(" · ")}
        </p>
      )}
      {card.badges.length > 0 && (
        <p className="mt-auto pt-3 text-xs text-positive">{card.badges.slice(0, 3).map((b) => badgeLabels[b]).join(" · ")}</p>
      )}
    </Link>
  )
}

function SaveDialog({
  open,
  onOpenChange,
  onSave,
  suggestion,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  onSave: (label: string) => void
  suggestion: string
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display text-h3">Save this search</DialogTitle>
          <DialogDescription>We’ll show how many new people match each time you come back.</DialogDescription>
        </DialogHeader>
        {open && <SaveForm suggestion={suggestion} onSave={(l) => (onSave(l), onOpenChange(false))} />}
      </DialogContent>
    </Dialog>
  )
}

function SaveForm({ suggestion, onSave }: { suggestion: string; onSave: (label: string) => void }) {
  const [label, setLabel] = React.useState(suggestion)
  const [error, setError] = React.useState<string>()
  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (!label.trim()) return setError("Give it a name.")
        onSave(label.trim())
      }}
    >
      <Field label="Name" error={error}>
        {(p) => <Input {...p} value={label} onChange={(e) => setLabel(e.target.value)} />}
      </Field>
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="ghost">
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit">Save search</Button>
      </DialogFooter>
    </form>
  )
}
