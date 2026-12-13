// Every answer is saved as text. These helpers handle the ones with several parts.

/** "a\nb" -> ["a", "b"] */
export const lines = (value: string) => value.split("\n").filter(Boolean);

export const toggleLine = (value: string, item: string) => {
  const current = lines(value);
  return (current.includes(item) ? current.filter((x) => x !== item) : [...current, item]).join("\n");
};

/** Read one "key: value" line. */
export function getPair(value: string, key: string): string {
  const line = value.split("\n").find((l) => l.startsWith(`${key}: `));
  return line ? line.slice(key.length + 2) : "";
}

/** Change one "key: value" line, keeping the lines in the order of `keys`. */
export function setPair(value: string, keys: string[], key: string, next: string): string {
  return [...new Set(keys)]
    .map((k) => [k, k === key ? next : getPair(value, k)])
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");
}
