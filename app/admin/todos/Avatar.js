import { Bot, User } from 'lucide-react'
import page from './todos.module.css'

// One fixed color per colleague, picked by their place in the list sorted by id, so the
// same person keeps the same color on every card and in the filter row.
const COLORS = ['#e8833a', '#5b6ee1', '#1d9e75', '#d4537e', '#8a5cd6', '#c99a14', '#2f8fbf', '#7a8b2e']

// A colleague's photo, shown whole behind their letter (never cropped to a face), matched by display name.
const PHOTOS = [[['陳冠宇', '冠宇', 'pierre', 'pierre chen'], '/team-avatars/pierre.jpg']]
export function photoFor(name = '') {
  const key = name.trim().toLowerCase()
  return PHOTOS.find(([names]) => names.includes(key))?.[1] || null
}

export function colorMap(people) {
  return Object.fromEntries([...people].sort((a, b) => a.id - b.id).map((p, i) => [p.id, COLORS[i % COLORS.length]]))
}

// A Chinese full name shows its given name (陳冠宇 → 冠宇); other names show their first letter.
export function initials(name = '') {
  const text = name.trim()
  if (!text) return '?'
  if (/^[㐀-鿿]+$/.test(text)) return text.length >= 3 ? text.slice(-2) : text
  return text[0].toUpperCase()
}

export default function Avatar({ assignee, colors, size = 24, title }) {
  const style = { width: size, height: size, flexBasis: size, fontSize: Math.round(size * 0.42) }
  const text = assignee?.type === 'user' || assignee?.type === 'external' ? initials(assignee.name) : ''
  if (text.length > 1) style.fontSize = Math.round(size * 0.36)
  const label = title ?? (assignee ? assignee.name : '未指派')
  if (!assignee) return <span className={`${page.avatar} ${page.avatarNone}`} style={style} title={label} aria-label={label}><User size={size * 0.55} /></span>
  if (assignee.type === 'agent') return <span className={`${page.avatar} ${page.avatarAgent}`} style={style} title={`AI ${label}`} aria-label={`AI ${label}`}><Bot size={size * 0.6} /></span>
  const photo = assignee.type === 'user' && photoFor(assignee.name)
  if (photo) return <span className={`${page.avatar} ${page.avatarPhoto}`} style={{ ...style, backgroundImage: `url(${photo})` }} title={label} aria-label={label}>{text}</span>
  const background = assignee.type === 'user' ? colors[assignee.id] || COLORS[0] : '#9a9a9a'
  return <span className={page.avatar} style={{ ...style, background }} title={label} aria-label={label}>{text}</span>
}
