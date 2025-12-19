export function createId(prefix = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

