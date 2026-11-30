// ZIP32, UTF-8 filenames, raw DEFLATE, and a fixed 1980-01-01 DOS date.
// The atlas fits in memory. Refuse ZIP64 sizes rather than truncating offsets.
import assert from "node:assert/strict";
import { crc32, deflateRawSync, inflateRawSync } from "node:zlib";

const localSignature = 0x04034b50;
const directorySignature = 0x02014b50;
const endSignature = 0x06054b50;
const utf8 = 0x0800;
const deflate = 8;
const dosDate = 0x21;

function checkSize(bytes) {
  assert(bytes < 0xffffffff, "Release exceeds the ZIP32 size limit");
}

export function createZip(entries) {
  assert(entries.length < 0xffff, "Release exceeds the ZIP32 entry limit");
  const records = [];
  const directory = [];
  let offset = 0;
  for (const { name, bytes } of entries) {
    const filename = Buffer.from(name, "utf8");
    const packed = deflateRawSync(bytes, { level: 9 });
    const checksum = crc32(bytes);
    checkSize(bytes.length);
    checkSize(packed.length);
    assert(filename.length < 0xffff, "Archive filename is too long");
    const header = Buffer.alloc(30);
    header.writeUInt32LE(localSignature);
    header.writeUInt16LE(20, 4);
    header.writeUInt16LE(utf8, 6);
    header.writeUInt16LE(deflate, 8);
    header.writeUInt16LE(dosDate, 12);
    header.writeUInt32LE(checksum, 14);
    header.writeUInt32LE(packed.length, 18);
    header.writeUInt32LE(bytes.length, 22);
    header.writeUInt16LE(filename.length, 26);
    records.push(header, filename, packed);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(directorySignature);
    central.writeUInt16LE(20, 4);
    header.copy(central, 6, 4, 30);
    central.writeUInt32LE(offset, 42);
    directory.push(central, filename);
    offset += header.length + filename.length + packed.length;
    checkSize(offset);
  }
  const catalog = Buffer.concat(directory);
  checkSize(offset + catalog.length);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(endSignature);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(catalog.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...records, catalog, end]);
}

// Compare actual decompressed members against the current approved inputs.
// Verify the local headers and central directory so either index lists the same data.
export function verifyZip(archive, entries) {
  const end = archive.length - 22;
  assert(end >= 0 && archive.readUInt32LE(end) === endSignature, "Invalid ZIP footer");
  assert.equal(archive.readUInt16LE(end + 8), entries.length, "Unexpected ZIP member count");
  assert.equal(archive.readUInt16LE(end + 10), entries.length);
  const start = archive.readUInt32LE(end + 16);
  assert.equal(start + archive.readUInt32LE(end + 12), end);
  let cursor = start;
  let local = 0;
  for (const { name, bytes } of entries) {
    assert.equal(archive.readUInt32LE(cursor), directorySignature, name);
    assert.equal(archive.readUInt32LE(local), localSignature, name);
    assert.equal(archive.readUInt32LE(cursor + 42), local, name);
    assert.equal(archive.readUInt16LE(local + 6), utf8, name);
    assert.equal(archive.readUInt16LE(local + 8), deflate, name);
    assert.equal(archive.readUInt16LE(local + 28), 0, name);
    assert.equal(archive.readUInt16LE(cursor + 30), 0, name);
    assert.equal(archive.readUInt16LE(cursor + 32), 0, name);
    assert(archive.subarray(local + 4, local + 30).equals(archive.subarray(cursor + 6, cursor + 32)), name);
    const nameLength = archive.readUInt16LE(cursor + 28);
    assert.equal(archive.toString("utf8", cursor + 46, cursor + 46 + nameLength), name);
    assert.equal(archive.toString("utf8", local + 30, local + 30 + nameLength), name);
    assert.equal(archive.readUInt32LE(local + 14), crc32(bytes), name);
    assert.equal(archive.readUInt32LE(local + 22), bytes.length, name);
    const dataStart = local + 30 + nameLength;
    local = dataStart + archive.readUInt32LE(cursor + 20);
    assert(local <= start, name);
    const unpacked = inflateRawSync(archive.subarray(dataStart, local), { maxOutputLength: Math.max(bytes.length, 1) });
    assert(unpacked.equals(bytes), `Archive member differs from its input: ${name}`);
    cursor += 46 + nameLength;
  }
  assert.equal(local, start);
  assert.equal(cursor, end);
}
