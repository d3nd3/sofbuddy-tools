// Run with: node --test tools/tests/entity_text/entities.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { bytesToText, textToBytes } from "../../../src/bytes.ts";
import { formatOrigin, parseEntityString, serializeEntityString } from "../../../src/entities.ts";

test("every byte survives reading and saving", () => {
  const all = Uint8Array.from({ length: 256 }, (_, i) => i);
  assert.deepEqual(textToBytes(bytesToText(all)), all);
});

test("text with coloured characters and \\n is saved as it was read", () => {
  const text = '{\r\n"classname" "worldspawn"\r\n"message" "\x01\x95caf\xe9\\nline two"\r\n}\r\n';
  assert.equal(serializeEntityString(parseEntityString(text)), text);
});

test("values cannot break the file", () => {
  const text = serializeEntityString([{ pairs: [["message", 'say "hi"\nnow']] }]);
  assert.equal(text, "{\r\n\"message\" \"say 'hi' now\"\r\n}\r\n");
});

test("positions are rounded", () => {
  assert.equal(formatOrigin(-1191.0651898, 32, -0.00001), "-1191.065 32 0");
});
