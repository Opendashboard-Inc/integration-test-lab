export function getValueAtPath(obj: any, path: string): any {
    return path
        .replace(/\[(\d+)]/g, '.$1')
        .split('.')
        .reduce((acc, part) => acc?.[part], obj);
}

export function setValueAtPath(obj: any, path: string, value: any): Record<string, any> {
    const keys = path.replace(/\[(\d+)]/g, '.$1').split('.');
    const clone = {...obj};
    let cursor: any = clone;

    keys.slice(0, -1).forEach((key, idx) => {
        const isArrayIndex = /^\d+$/.test(keys[idx + 1]);
        if (!cursor[key]) cursor[key] = isArrayIndex ? [] : {};
        cursor = cursor[key];
    });

    cursor[keys[keys.length - 1]] = value;
    return clone;
}
