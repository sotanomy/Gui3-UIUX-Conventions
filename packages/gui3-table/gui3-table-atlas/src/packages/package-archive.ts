// npm local installs accept a POSIX tar stream compressed with gzip.
const encode = new TextEncoder();
function header(path: string, length: number) {
  const block = new Uint8Array(512);
  const field = (offset: number, text: string) =>
    block.set(encode.encode(text), offset);
  const octal = (n: number, width: number) =>
    n.toString(8).padStart(width - 1, "0") + "\0";
  const name = "package/" + path;
  if (encode.encode(name).length > 100)
    throw new Error("Package path exceeds tar limit");
  field(0, name);
  field(100, octal(0o644, 8));
  field(108, octal(0, 8));
  field(116, octal(0, 8));
  field(124, octal(length, 12));
  field(136, octal(0, 12));
  field(148, "        ");
  field(156, "0");
  field(257, "ustar\0");
  field(263, "00");
  field(
    148,
    block
      .reduce((sum, n) => sum + n, 0)
      .toString(8)
      .padStart(6, "0") + "\0 ",
  );
  return block;
}
export async function packageArchive(
  files: Record<string, string>,
): Promise<Blob> {
  const blocks: BlobPart[] = [];
  for (const [path, source] of Object.entries(files)) {
    const bytes = encode.encode(source);
    blocks.push(
      header(path, bytes.length),
      bytes,
      new Uint8Array((512 - (bytes.length % 512)) % 512),
    );
  }
  blocks.push(new Uint8Array(1024));
  const compressed = new Blob(blocks)
    .stream()
    .pipeThrough(new CompressionStream("gzip"));
  return new Response(compressed).blob();
}
