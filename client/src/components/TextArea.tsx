import type { ComponentProps } from 'react'
import './TextField.css'

type Props = ComponentProps<'textarea'> & {
  label: string
  error?: string
  hideLabel?: boolean
}

export function TextArea({ label, error, hideLabel, id, className = '', ...textareaProps }: Props) {
  return (
    <div className="field">
      <label htmlFor={id} className={hideLabel ? 'visually-hidden' : 'label'}>
        {label}
      </label>
      <textarea
        id={id}
        className={`field-input ${error ? 'field-input-error' : ''} ${className}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...textareaProps}
      />
      {error && (
        <p id={`${id}-error`} className="small error-text">
          {error}
        </p>
      )}
    </div>
  )
}
