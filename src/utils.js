export function normalizedCompare(a, b) {
    return a.localeCompare(b, undefined, { sensitivity: 'base' })
}

export function groupBy(array, property) {
    return array.reduce((memo, x) => {
        memo[x[property]] ||= [];
        memo[x[property]].push(x);
        return memo;
    }, {});
}
