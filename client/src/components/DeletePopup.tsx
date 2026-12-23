import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { api } from '../api.ts'
import './DeletePopup.css'

type Props = {
  recipeId: number
  onClose: () => void
}

export function DeletePopup({ recipeId, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  async function handleDelete() {
    setDeleting(true)
    try {
      await api(`/recipes/${recipeId}`, 'DELETE')
      navigate('/my-recipes')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong.')
      setDeleting(false)
    }
  }

  return (
    <dialog ref={dialogRef} className="popup" aria-labelledby="popup-title" onCancel={onClose}>
      <h2 id="popup-title" className="subheading">
        Delete this recipe?
      </h2>
      <p className="small muted">This can't be undone.</p>
      {error && <p className="small error-text">{error}</p>}
      <div className="popup-actions">
        <button type="button" className="button button-secondary" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="button button-danger-filled"
          onClick={handleDelete}
          disabled={deleting}
        >
          Delete
        </button>
      </div>
    </dialog>
  )
}
