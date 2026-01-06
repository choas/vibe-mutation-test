/**
 * Converts a string to a URL-friendly slug.
 * Replaces spaces with hyphens, removes special characters, lowercases.
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Truncates a string to the specified length, adding ellipsis if truncated.
 * If maxLength is less than 4, returns just the ellipsis.
 */
export function truncate(text: string, maxLength: number): string {
  if (maxLength < 4) {
    return '...';
  }
  if (text.length <= maxLength) {
    return text;
  }
  return text.slice(0, maxLength - 3) + '...';
}

/**
 * Capitalizes the first letter of each word in a string.
 */
export function titleCase(text: string): string {
  return text
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Reverses a string.
 */
export function reverse(text: string): string {
  return text.split('').reverse().join('');
}

/**
 * Counts occurrences of a substring in a string.
 */
export function countOccurrences(text: string, search: string): number {
  if (search.length === 0) {
    return 0;
  }
  let count = 0;
  let position = 0;
  while ((position = text.indexOf(search, position)) !== -1) {
    count++;
    position += search.length;
  }
  return count;
}

/**
 * Pads a string to the specified length with the given character.
 * Pads on the left by default.
 */
export function pad(
  text: string,
  length: number,
  char: string = ' ',
  padLeft: boolean = true
): string {
  if (text.length >= length) {
    return text;
  }
  const padding = char.repeat(length - text.length);
  return padLeft ? padding + text : text + padding;
}
