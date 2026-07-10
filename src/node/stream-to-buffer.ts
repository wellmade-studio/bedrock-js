/**
 * Drain a readable stream into a single `Buffer`. Accepts both Node
 * streams (`Readable`) and Web streams (`ReadableStream<Uint8Array>`).
 *
 * @safety Buffers the entire stream in memory. Reject for unbounded
 * sources — use a transform pipeline (`pipeline(...)`) instead.
 */
export async function streamToBuffer(
  stream: AsyncIterable<Buffer | Uint8Array | string> | ReadableStream<Uint8Array>,
): Promise<Buffer> {
  const chunks: Buffer[] = [];
  // Discriminate on `getReader` (unique to ReadableStream) rather than
  // `Symbol.asyncIterator`: modern lib types make ReadableStream itself
  // async-iterable, so an `asyncIterator in stream` guard no longer
  // distinguishes the two union members (TS 7 narrows the else-branch to
  // `never`). `getReader` is only present on the Web-stream side.
  if ('getReader' in stream) {
    const reader = stream.getReader();
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }

        chunks.push(Buffer.from(value));
      }
    } finally {
      reader.releaseLock();
    }
  } else {
    for await (const chunk of stream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
  }

  return Buffer.concat(chunks);
}
