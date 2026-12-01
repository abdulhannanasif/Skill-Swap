import { supabase } from '../lib/supabase'
import { validateImageFile, MAX_AVATAR_BYTES, MAX_IMAGE_BYTES } from '../utils/validators'

export type StorageBucket = 'profile-images' | 'community-images' | 'skill-images'

export async function uploadImage(
  bucket: StorageBucket,
  userId: string,
  file: File
): Promise<string> {
  const maxBytes = bucket === 'profile-images' ? MAX_AVATAR_BYTES : MAX_IMAGE_BYTES
  const validationError = validateImageFile(file, maxBytes)
  if (validationError) {
    throw new Error(validationError)
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const safeExt = ['jpg', 'jpeg', 'png', 'webp'].includes(ext) ? ext : 'jpg'
  const filePath = `${userId}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${safeExt}`

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    })

  if (uploadError) {
    throw new Error(uploadError.message)
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(filePath)
  return data.publicUrl
}

export async function deleteImageByPublicUrl(
  bucket: StorageBucket,
  publicUrl: string | null | undefined
): Promise<void> {
  if (!publicUrl) return
  const marker = `/storage/v1/object/public/${bucket}/`
  const idx = publicUrl.indexOf(marker)
  if (idx === -1) return
  const relativePath = decodeURIComponent(publicUrl.slice(idx + marker.length))
  if (!relativePath) return
  await supabase.storage.from(bucket).remove([relativePath])
}
