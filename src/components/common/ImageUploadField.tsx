import { useRef, useState } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import { validateImageFile, MAX_AVATAR_BYTES, MAX_IMAGE_BYTES } from '../../utils/validators'

interface ImageUploadFieldProps {
  label: string
  currentUrl?: string | null
  onFileSelected: (file: File | null) => void
  isAvatar?: boolean
  helperText?: string
}

export function ImageUploadField({
  label,
  currentUrl,
  onFileSelected,
  isAvatar = false,
  helperText,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const displayUrl = previewUrl ?? (currentUrl || null)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null
    if (!file) return

    const err = validateImageFile(file, isAvatar ? MAX_AVATAR_BYTES : MAX_IMAGE_BYTES)
    if (err) {
      setErrorMsg(err)
      e.target.value = ''
      return
    }

    setErrorMsg(null)
    const objectUrl = URL.createObjectURL(file)
    setPreviewUrl(objectUrl)
    onFileSelected(file)
  }

  function handleClear() {
    setPreviewUrl(null)
    setErrorMsg(null)
    if (inputRef.current) inputRef.current.value = ''
    onFileSelected(null)
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-700">{label}</label>
      <div className="flex flex-wrap items-center gap-4">
        {displayUrl && (
          <div className="relative">
            <img
              src={displayUrl}
              alt="Preview"
              className={
                isAvatar
                  ? 'h-20 w-20 rounded-full border border-slate-200 object-cover'
                  : 'h-24 w-36 rounded-xl border border-slate-200 object-cover'
              }
            />
            {previewUrl && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear selected image"
                className="absolute -top-2 -right-2 rounded-full bg-white p-1 text-rose-600 shadow-sm ring-1 ring-slate-200 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
          >
            <ImagePlus className="h-4 w-4 text-indigo-600" />
            {displayUrl ? 'Replace Image' : 'Upload Image'}
          </button>
          <p className="text-xs text-slate-500">
            {helperText ?? `JPG, PNG, or WebP up to ${isAvatar ? '3MB' : '5MB'}.`}
          </p>
          {errorMsg && <p className="text-xs font-medium text-rose-600">{errorMsg}</p>}
        </div>
      </div>
    </div>
  )
}
