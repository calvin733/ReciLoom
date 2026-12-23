import { Link } from 'react-router'
import { BackIcon, ForwardIcon } from './icons.tsx'
import './SlimButton.css'

type Props = {
  to: string
  label: string
  icon: 'left' | 'right'
  state?: unknown
}

export function SlimButton({ to, label, icon, state }: Props) {
  return (
    <Link to={to} state={state} className={`button button-secondary slim-button-${icon}`}>
      {icon === 'left' && <BackIcon />}
      {label}
      {icon === 'right' && <ForwardIcon />}
    </Link>
  )
}
