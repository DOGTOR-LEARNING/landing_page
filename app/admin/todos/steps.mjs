// Steps of a to-do (hand-offs between colleagues): small helpers shared by the views.

// "1/3": steps done out of all.
export const stepProgress = steps => `${steps.filter(s => s.status === 'done').length}/${steps.length}`

// Everyone who owns a step, once each, in step order.
export function stepOwners(steps) {
  const seen = new Map()
  for (const s of steps) if (s.assignee?.id && !seen.has(s.assignee.id)) seen.set(s.assignee.id, s.assignee)
  return [...seen.values()]
}

// The step whose turn it is: the first one not done.
export const currentStep = steps => (steps || []).find(s => s.status !== 'done') || null

// Hours of all parts that have an estimate (0 when none has one).
export const partsPoints = steps => (steps || []).reduce((total, s) => total + (s.estimate_points || 0), 0)

// Each owner's own hours: { userId: hours } from the parts they own.
export function pointsByOwner(steps) {
  const out = {}
  for (const s of steps || []) if (s.assignee?.id && s.estimate_points) out[s.assignee.id] = (out[s.assignee.id] || 0) + s.estimate_points
  return out
}

// Whether a user owns the to-do: one of its parts, or (with no parts) its assignee.
export function ownsTodo(todo, userId) {
  const steps = todo.steps || []
  if (steps.some(s => s.assignee?.id === userId)) return true
  return todo.assignee?.type === 'user' && todo.assignee.id === userId
}
