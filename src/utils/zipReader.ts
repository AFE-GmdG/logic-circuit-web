// Abhängigkeitsfreier Pure-TypeScript-ZIP-Reader (STORE + DEFLATE via DecompressionStream)

const EOCD_SIGNATURE = 0x06054b50;
const CENTRAL_DIR_SIGNATURE = 0x02014b50;
const LOCAL_FILE_HEADER_SIGNATURE = 0x04034b50;
const METHOD_STORE = 0;
const METHOD_DEFLATE = 8;

function toUint8Array(data: ArrayBuffer | Uint8Array): Uint8Array {
  return data instanceof Uint8Array ? data : new Uint8Array(data);
}

function normalizeZipEntryPath(rawPath: string): string {
  return rawPath
    .replace(/\\/g, "/")
    .split("/")
    .map((segment) => segment.trim())
    .filter((segment) => segment.length > 0 && segment !== "." && segment !== "..")
    .join("/");
}

function shouldIgnoreZipEntry(rawName: string, normalizedPath: string): boolean {
  if (!normalizedPath || rawName.endsWith("/") || rawName.endsWith("\\")) {
    return true;
  }
  if (normalizedPath.startsWith("__MACOSX/") || normalizedPath === "__MACOSX") {
    return true;
  }
  const baseName = normalizedPath.split("/").pop() ?? "";
  return baseName === ".DS_Store" || baseName === "Thumbs.db";
}

function findEndOfCentralDirectory(bytes: Uint8Array): number {
  const minOffset = Math.max(0, bytes.length - 22 - 0xffff);
  for (let offset = bytes.length - 22; offset >= minOffset; offset -= 1) {
    if (
      bytes[offset] === 0x50 &&
      bytes[offset + 1] === 0x4b &&
      bytes[offset + 2] === 0x05 &&
      bytes[offset + 3] === 0x06
    ) {
      return offset;
    }
  }
  return -1;
}

function decodeEntryFileName(bytes: Uint8Array, generalPurposeFlag: number): string {
  const useUtf8 = (generalPurposeFlag & 0x0800) !== 0;
  try {
    return new TextDecoder(useUtf8 ? "utf-8" : "utf-8", { fatal: false }).decode(bytes);
  } catch {
    return Array.from(bytes, (b) => String.fromCharCode(b)).join("");
  }
}

async function inflateDeflateRaw(compressed: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream !== "function") {
    throw new Error("Dieser Browser unterstützt DecompressionStream('deflate-raw') nicht.");
  }

  const stream = new DecompressionStream("deflate-raw");
  const writer = stream.writable.getWriter();
  const copy = new Uint8Array(compressed.byteLength);
  copy.set(compressed);
  void writer.write(copy).then(() => writer.close());

  const reader = stream.readable.getReader();
  const chunks: Uint8Array[] = [];
  let totalLength = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    if (value) {
      chunks.push(value);
      totalLength += value.byteLength;
    }
  }

  const result = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return result;
}

/**
 * Liest ein ZIP-Archiv (STORE & DEFLATE) rein clientseitig ein und gibt eine Map (Pfad -> Bytes) zurück.
 */
export async function readZipArchive(data: ArrayBuffer | Uint8Array): Promise<Map<string, Uint8Array>> {
  const bytes = toUint8Array(data);
  if (bytes.length < 22) {
    throw new Error("Ungültiges ZIP-Archiv (Datei zu klein).");
  }

  const eocdOffset = findEndOfCentralDirectory(bytes);
  if (eocdOffset < 0) {
    throw new Error("Ungültiges ZIP-Archiv (End-of-Central-Directory nicht gefunden).");
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint32(eocdOffset, true) !== EOCD_SIGNATURE) {
    throw new Error("Ungültige ZIP-Signatur.");
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const centralDirSize = view.getUint32(eocdOffset + 12, true);
  const centralDirOffset = view.getUint32(eocdOffset + 16, true);

  if (centralDirOffset + centralDirSize > bytes.length) {
    throw new Error("Ungültiges ZIP-Archiv (Central Directory außerhalb der Dateigrenzen).");
  }

  const entries = new Map<string, Uint8Array>();
  let cursor = centralDirOffset;

  for (let index = 0; index < totalEntries; index += 1) {
    if (cursor + 46 > bytes.length || view.getUint32(cursor, true) !== CENTRAL_DIR_SIGNATURE) {
      throw new Error("Ungültiger Central-Directory-Eintrag im ZIP-Archiv.");
    }

    const generalPurposeFlag = view.getUint16(cursor + 8, true);
    const compressionMethod = view.getUint16(cursor + 10, true);
    const compressedSize = view.getUint32(cursor + 20, true);
    const fileNameLength = view.getUint16(cursor + 28, true);
    const extraFieldLength = view.getUint16(cursor + 30, true);
    const commentLength = view.getUint16(cursor + 32, true);
    const localHeaderOffset = view.getUint32(cursor + 42, true);

    const nameStart = cursor + 46;
    const nameEnd = nameStart + fileNameLength;
    if (nameEnd > bytes.length) {
      throw new Error("Ungültiger Dateiname im ZIP-Archiv.");
    }

    const rawName = decodeEntryFileName(bytes.subarray(nameStart, nameEnd), generalPurposeFlag);
    const normalizedPath = normalizeZipEntryPath(rawName);
    cursor = nameEnd + extraFieldLength + commentLength;

    if (shouldIgnoreZipEntry(rawName, normalizedPath)) {
      continue;
    }

    if ((generalPurposeFlag & 0x0001) !== 0) {
      throw new Error(`Verschlüsselter ZIP-Eintrag wird nicht unterstützt: ${normalizedPath}`);
    }

    if (localHeaderOffset + 30 > bytes.length || view.getUint32(localHeaderOffset, true) !== LOCAL_FILE_HEADER_SIGNATURE) {
      throw new Error(`Ungültiger Local-File-Header für '${normalizedPath}'.`);
    }

    const localNameLen = view.getUint16(localHeaderOffset + 26, true);
    const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const dataEnd = dataStart + compressedSize;
    if (dataEnd > bytes.length) {
      throw new Error(`Unvollständige Nutzdaten für '${normalizedPath}'.`);
    }

    const compressedSlice = bytes.subarray(dataStart, dataEnd);
    let content: Uint8Array;

    if (compressionMethod === METHOD_STORE) {
      content = compressedSlice.slice();
    } else if (compressionMethod === METHOD_DEFLATE) {
      content = await inflateDeflateRaw(compressedSlice);
    } else {
      throw new Error(`Nicht unterstützte ZIP-Kompressionsmethode (${compressionMethod}) für '${normalizedPath}'.`);
    }

    entries.set(normalizedPath, content);
  }

  return entries;
}

/**
 * Liest alle Einträge eines ZIP-Archivs als UTF-8-Text ein.
 */
export async function readZipTextEntries(data: ArrayBuffer | Uint8Array): Promise<Map<string, string>> {
  const binaryEntries = await readZipArchive(data);
  const decoder = new TextDecoder("utf-8");
  const textEntries = new Map<string, string>();
  for (const [entryPath, content] of binaryEntries.entries()) {
    textEntries.set(entryPath, decoder.decode(content));
  }
  return textEntries;
}
