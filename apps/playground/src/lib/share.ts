// A shared program travels inside the link itself, after the #, so it is never
// sent to a server.
const PREFIX = '#code=';

async function pipe(data: Uint8Array, stream: CompressionStream | DecompressionStream) {
  const body = new Blob([data as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(body).arrayBuffer());
}

export async function createShareLink(code: string): Promise<string> {
  const bytes = await pipe(new TextEncoder().encode(code), new CompressionStream('deflate-raw'));
  let binary = '';
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${window.location.origin}/play${PREFIX}${encoded}`;
}

/** The program in a link, or null if there is none or it is damaged. */
export async function readShareLink(hash: string): Promise<string | null> {
  if (hash.indexOf(PREFIX) !== 0) return null;
  try {
    const base64 = hash.slice(PREFIX.length).replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    return new TextDecoder().decode(await pipe(bytes, new DecompressionStream('deflate-raw')));
  } catch {
    return null;
  }
}
