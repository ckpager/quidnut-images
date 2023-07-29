export function normalizedCompare(a, b) {
    return a.localeCompare(b, undefined, { sensitivity: 'base' })
}
