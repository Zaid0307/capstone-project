// Reads one file out of a ZIP archive in the browser, as a stream, without
// loading the archive into memory and without a library (E138): the central
// directory at the end tells where the entry is; its bytes are sliced from the
// File and inflated with the built-in DecompressionStream ('deflate-raw').
// Handles ZIP64 (Apple Health exports can be several GB).

const EOCD = 0x06054b50;
const ZIP64_LOCATOR = 0x07064b50;
const ZIP64_EOCD = 0x06064b50;
const CENTRAL = 0x02014b50;
const LOCAL = 0x04034b50;
const MAX_32 = 0xffffffff;

export class ZipError extends Error {}

const bytesOf = async (blob, start, end) => new DataView(await blob.slice(start, end).arrayBuffer());
const big = (view, offset) => Number(view.getBigUint64(offset, true));

async function centralDirectory(blob) {
  const tailStart = Math.max(0, blob.size - 65_557);
  const tail = await bytesOf(blob, tailStart, blob.size);
  let at = -1;
  for (let index = tail.byteLength - 22; index >= 0; index -= 1) {
    if (tail.getUint32(index, true) === EOCD) {
      at = index;
      break;
    }
  }
  if (at < 0) throw new ZipError('notZip');
  let size = tail.getUint32(at + 12, true);
  let offset = tail.getUint32(at + 16, true);
  if (offset === MAX_32 || size === MAX_32) {
    const locatorAt = at - 20;
    if (locatorAt < 0 || tail.getUint32(locatorAt, true) !== ZIP64_LOCATOR) throw new ZipError('notZip');
    const zip64At = big(tail, locatorAt + 8);
    const zip64 = await bytesOf(blob, zip64At, zip64At + 56);
    if (zip64.getUint32(0, true) !== ZIP64_EOCD) throw new ZipError('notZip');
    size = big(zip64, 40);
    offset = big(zip64, 48);
  }
  return { offset, size };
}

// Entries of the archive: [{ name, method, compressedSize, localOffset }].
export async function zipEntries(blob) {
  const { offset, size } = await centralDirectory(blob);
  const view = await bytesOf(blob, offset, offset + size);
  const decoder = new TextDecoder();
  const entries = [];
  for (let at = 0; at + 46 <= view.byteLength && view.getUint32(at, true) === CENTRAL; ) {
    const nameLength = view.getUint16(at + 28, true);
    const extraLength = view.getUint16(at + 30, true);
    const commentLength = view.getUint16(at + 32, true);
    const name = decoder.decode(new Uint8Array(view.buffer, view.byteOffset + at + 46, nameLength));
    let compressedSize = view.getUint32(at + 20, true);
    const uncompressedSize = view.getUint32(at + 24, true);
    let localOffset = view.getUint32(at + 42, true);
    // ZIP64 extra field: the 64-bit values, in this order, for those set to 0xFFFFFFFF.
    for (let extra = at + 46 + nameLength; extra + 4 <= at + 46 + nameLength + extraLength; ) {
      const id = view.getUint16(extra, true);
      const length = view.getUint16(extra + 2, true);
      if (id === 0x0001) {
        let field = extra + 4;
        if (uncompressedSize === MAX_32) field += 8;
        if (compressedSize === MAX_32) {
          compressedSize = big(view, field);
          field += 8;
        }
        if (localOffset === MAX_32) localOffset = big(view, field);
      }
      extra += 4 + length;
    }
    entries.push({ name, method: view.getUint16(at + 10, true), compressedSize, localOffset });
    at += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

// A stream of the bytes of one entry. onBytes(count) reports the compressed
// bytes read so far, for a progress bar.
export async function zipEntryStream(blob, entry, onBytes = () => {}) {
  const local = await bytesOf(blob, entry.localOffset, entry.localOffset + 30);
  if (local.getUint32(0, true) !== LOCAL) throw new ZipError('notZip');
  const start = entry.localOffset + 30 + local.getUint16(26, true) + local.getUint16(28, true);
  let read = 0;
  const counted = blob.slice(start, start + entry.compressedSize).stream().pipeThrough(
    new TransformStream({
      transform(chunk, controller) {
        read += chunk.byteLength;
        onBytes(read);
        controller.enqueue(chunk);
      },
    })
  );
  if (entry.method === 0) return counted;
  if (entry.method === 8 && typeof DecompressionStream === 'function') return counted.pipeThrough(new DecompressionStream('deflate-raw'));
  throw new ZipError('unsupported');
}
