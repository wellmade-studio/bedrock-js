/**
 * Trigger a browser download for a `Blob`. Creates a hidden anchor, clicks
 * it, and revokes the temporary object URL on the next tick.
 *
 * @safety The object URL is revoked synchronously after the click; some
 * older browsers used to need a longer delay, but modern engines fire the
 * download before the next microtask. If you ship to ancient targets,
 * extend the revoke into a `setTimeout(…, 0)`.
 *
 * @example
 *   downloadBlob(new Blob([csv], { type: 'text/csv' }), 'report.csv');
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.append(anchor);
  try {
    anchor.click();
  } finally {
    anchor.remove();
    URL.revokeObjectURL(url);
  }
}
