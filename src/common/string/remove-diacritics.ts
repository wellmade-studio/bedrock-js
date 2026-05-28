/**
 * Strip combining diacritical marks from a string. Works by decomposing
 * the string with NFD then dropping the combining-mark Unicode block
 * (`U+0300..U+036F`).
 *
 * Use for case-insensitive, accent-insensitive search and slug generation.
 * Does not transliterate non-Latin scripts (`ß` stays `ß`, `Ł` stays `Ł`);
 * dedicated transliteration is out of scope for bedrock.
 *
 * @example
 *   removeDiacritics('café');      // 'cafe'
 *   removeDiacritics('Crème brûlée'); // 'Creme brulee'
 */
export function removeDiacritics(value: string): string {
  return value.normalize('NFD').replaceAll(/[̀-ͯ]/g, '');
}
