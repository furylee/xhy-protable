export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

export function handleProp(prop: string): string {
  return prop
}

export function formatDataAttributes(dataAttribute?: Record<string, any>): Record<string, any> {
  if (!dataAttribute || typeof dataAttribute !== 'object') return {}
  return { ...dataAttribute }
}
