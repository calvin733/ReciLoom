import { useRef, useState, type ChangeEvent } from 'react'
import { api } from '../api.ts'
import { resizePhoto } from '../resizePhoto.ts'
import { PencilIcon, TrashIcon } from './icons.tsx'
import './PhotoField.css'

type Props = {
  photoUrl: string | null
  onChange: (photoUrl: string | null) => void
}

export function PhotoField({ photoUrl, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // supaya file yang sama bisa dipilih lagi
    if (!file) return

    setUploading(true)
    setError('')
    try {
      const photo = await resizePhoto(file)
      const { url } = await api<{ url: string }>('/photos', 'POST', photo)
      onChange(url)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  function chooseFile() {
    inputRef.current?.click()
  }

  return (
    <div className="photo-field">
      <span className="label">Recipe photo</span>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label="Choose recipe photo"
        hidden
        onChange={handleFile}
      />

      <div className="photo-box">
        {photoUrl ? (
          <div className="photo-preview">
            <img src={photoUrl} alt="Recipe" />
            <div className="photo-actions">
              <button type="button" aria-label="Change photo" onClick={chooseFile} disabled={uploading}>
                <PencilIcon />
              </button>
              <button type="button" aria-label="Remove photo" onClick={() => onChange(null)}>
                <TrashIcon />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="button button-secondary"
            onClick={chooseFile}
            disabled={uploading}
          >
            {uploading ? 'Uploading...' : 'Upload photo'}
          </button>
        )}
      </div>
      {error && <p className="small error-text">{error}</p>}
    </div>
  )
}
