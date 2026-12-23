import './Avatar.css'

export function Avatar({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.5 }} aria-hidden="true">
      {name.charAt(0).toUpperCase()}
    </span>
  )
}
