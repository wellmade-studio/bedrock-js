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
  if (Symbol.asyncIterator in stream) {
    for await (const chunk of stream as AsyncIterable<Buffer | Uint8Array | string>) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
  } else {
    const reader = (stream as ReadableStream<Uint8Array>).getReader();
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(Buffer.from(value));
      }
    } finally {
      reader.releaseLock();
    }
  }
  return Buffer.concat(chunks);
}
