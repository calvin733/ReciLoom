import type { ComponentProps } from 'react'
import './TextField.css'

type Props = ComponentProps<'input'> & {
  label: string
  error?: string
  hideLabel?: boolean
}

export function TextField({ label, error, hideLabel, id, ...inputProps }: Props) {
  return (
    <div className="field">
      <label htmlFor={id} className={hideLabel ? 'visually-hidden' : 'label'}>
        {label}
      </label>
      <input
        id={id}
        className={error ? 'field-input field-input-error' : 'field-input'}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...inputProps}
      />
      {error && (
        <p id={`${id}-error`} className="small error-text">
          {error}
        </p>
      )}
    </div>
  )
}
