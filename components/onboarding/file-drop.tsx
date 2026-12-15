"use client"

import * as React from "react"
import { FileTextIcon, UploadIcon } from "lucide-react"
import { cn } from "@/lib/utils"

const ACCEPT = [".pdf", ".doc", ".docx"]
const MAX_BYTES = 5 * 1024 * 1024

/** Drag-and-drop or tap-to-choose for a CV. Validates type and size. */
export function FileDrop({
  onFile,
  error,
  onError,
}: {
  onFile: (file: File) => void
  error?: string
  onError: (message: string) => void
}) {
  const [dragging, setDragging] = React.useState(false)
  const inputId = React.useId()
  const errorId = React.useId()

  function handle(file: File | undefined) {
    if (!file) return
    const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase()
    if (!ACCEPT.includes(ext)) return onError("Please upload a PDF or Word document.")
    if (file.size > MAX_BYTES) return onError("That file is over 5 MB. Try a smaller PDF.")
    onFile(file)
  }

  return (
    <div className="grid gap-2">
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          handle(e.dataTransfer.files[0])
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-4 rounded-card border border-dashed px-6 py-12 text-center transition-colors duration-200",
          "focus-within:ring-3 focus-within:ring-ring/20",
          dragging ? "border-ink bg-paper" : "border-ink/25 bg-paper/50 hover:border-ink/40 hover:bg-paper",
          error && "border-destructive/60"
        )}
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-bone text-ink">
          {dragging ? <FileTextIcon className="size-5" /> : <UploadIcon className="size-5" />}
        </span>
        <span>
          <span className="block font-medium text-ink">
            <span className="hidden sm:inline">Drop your CV here, or </span>
            <span className="underline decoration-ink/30 underline-offset-4 sm:no-underline">
              <span className="sm:hidden">Choose your CV</span>
              <span className="hidden sm:inline">choose a file</span>
            </span>
          </span>
          <span className="mt-1 block text-sm text-ink-muted">PDF or Word, up to 5 MB</span>
        </span>
        <input
          id={inputId}
          type="file"
          accept={ACCEPT.join(",")}
          className="sr-only"
          aria-describedby={error ? errorId : undefined}
          onChange={(e) => {
            handle(e.target.files?.[0])
            e.target.value = ""
          }}
        />
      </label>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
