import './RecipeBadge.css'

export function RecipeBadge({ isVariation }: { isVariation: boolean }) {
  return (
    <span className={isVariation ? 'badge muted' : 'badge badge-original'}>
      {isVariation ? 'Variation' : 'Original recipe'}
    </span>
  )
}
