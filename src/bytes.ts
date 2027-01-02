/**
 * SoF text has one byte per character, and the high ones are coloured or special glyphs.
 * Map every byte to the character with the same number, so that text is saved as it was read.
 */
export function bytesToText(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i += 8192) out += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return out;
}

/** Characters that SoF does not have become `?`. */
export function textToBytes(text: string): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    out[i] = code < 256 ? code : 63;
  }
  return out;
}
