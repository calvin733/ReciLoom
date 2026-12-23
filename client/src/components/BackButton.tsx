import { Link } from 'react-router'
import { BackIcon } from './icons.tsx'
import './BackButton.css'

type Props = {
  to: string
  label: string
  state?: unknown
}

export function BackButton({ to, label, state }: Props) {
  return (
    <Link to={to} state={state} className="button button-primary back-button">
      <BackIcon />
      <span>{label}</span>
    </Link>
  )
}
