import page from './todos.module.css'
import { AREA_STYLE } from './whiteboard.mjs'

// A to-do's category as a small tag in its area's colours, the full path on hover.
export default function AreaTag({ areas, id, className = '' }) {
  const area = areas.find(a => a.id === id)
  if (!area) return null
  const top = areas.find(a => a.id === area.parent_id)
  const style = AREA_STYLE[top?.key] || AREA_STYLE.dogtor
  return <span className={`${page.areaTag} ${className}`} style={{ background: style.tint, color: style.ink }} title={`${top?.name}／${area.name}`}>{area.name}</span>
}
