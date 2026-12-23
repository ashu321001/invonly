"use client"

import * as React from "react"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useRecruiterStore } from "@/lib/store/recruiter"
import { saveUnlockProgress } from "@/app/_actions/recruit"
import type { PipelineStage } from "@/types/recruiter"

export const stageInfo: Record<PipelineStage, { label: string; tone: string }> = {
  contacted: { label: "Contacted", tone: "bg-info/10 text-info border-info/30" },
  interviewing: { label: "Interviewing", tone: "bg-warn/10 text-warn border-warn/30" },
  offer: { label: "Offer", tone: "bg-lime/10 text-lime border-lime/30" },
  hired: { label: "Hired", tone: "bg-positive/10 text-positive border-positive/30" },
  "not-a-fit": { label: "Not a fit", tone: "bg-white/[0.04] text-fg-muted border-hairline-strong" },
}
export const STAGES = Object.keys(stageInfo) as PipelineStage[]

/** Pipeline stage and private notes for an unlocked candidate. */
export function PipelineControls({ candidateId }: { candidateId: string }) {
  const entry = useRecruiterStore((s) => s.pipeline[candidateId])
  const live = useRecruiterStore((s) => s.live)
  const setStageLocal = useRecruiterStore((s) => s.setStage)
  const setNoteLocal = useRecruiterStore((s) => s.setNote)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const setStage = (id: string, stage: PipelineStage) => {
    setStageLocal(id, stage)
    if (live) void saveUnlockProgress(id, { stage })
  }
  const setNote = (id: string, note: string) => {
    setNoteLocal(id, note)
    if (!live) return
    clearTimeout(timer.current)
    timer.current = setTimeout(() => void saveUnlockProgress(id, { note }), 700)
  }
  const noteId = React.useId()
  const stageId = React.useId()
  return (
    <section className="panel grid gap-4 rounded-2xl p-5" aria-label="Your pipeline">
      <div className="grid gap-2">
        <Label htmlFor={stageId}>Stage</Label>
        <Select value={entry?.stage ?? "contacted"} onValueChange={(v) => setStage(candidateId, v as PipelineStage)}>
          <SelectTrigger id={stageId}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STAGES.map((s) => (
              <SelectItem key={s} value={s}>
                {stageInfo[s].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor={noteId}>
          Private notes <span className="font-normal text-fg-muted">· your team only</span>
        </Label>
        <Textarea
          id={noteId}
          value={entry?.note ?? ""}
          onChange={(e) => setNote(candidateId, e.target.value)}
          placeholder="e.g. Strong on payments. Intro call Thursday."
          rows={4}
        />
      </div>
    </section>
  )
}
