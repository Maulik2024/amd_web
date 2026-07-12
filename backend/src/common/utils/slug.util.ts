import slugify from 'slugify';

export function toSlug(text: string): string {
  return slugify(text, { lower: true, strict: true, trim: true });
}

/**
 * Generates a unique slug by appending an incrementing suffix if needed.
 * `exists` should return true if the given slug is already taken (optionally excluding a record id).
 */
export async function generateUniqueSlug(
  base: string,
  exists: (slug: string) => Promise<boolean>,
): Promise<string> {
  const baseSlug = toSlug(base);
  let candidate = baseSlug;
  let counter = 1;
  while (await exists(candidate)) {
    candidate = `${baseSlug}-${counter}`;
    counter += 1;
  }
  return candidate;
}
