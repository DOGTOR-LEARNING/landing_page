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
