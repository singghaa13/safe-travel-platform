// Tasks with the same key wait for each other, so a "check, then save" cannot be
// overtaken by a second request. Works within one server process.
const queues = new Map()
export const oneAtATime = (key, task) => {
  const run = (queues.get(key) ?? Promise.resolve()).then(task)
  const settled = run.catch(() => {})
  queues.set(key, settled)
  settled.then(() => { if (queues.get(key) === settled) queues.delete(key) })
  return run
}
