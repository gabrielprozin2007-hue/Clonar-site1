const assert = require("node:assert/strict");
const test = require("node:test");
const { createPayload, crc16, key } = require("../pix.js");

function readFields(payload) {
  const fields = new Map();
  for (let offset = 0; offset < payload.length;) {
    const tag = payload.slice(offset, offset + 2);
    const length = Number(payload.slice(offset + 2, offset + 4));
    const valueStart = offset + 4;
    fields.set(tag, payload.slice(valueStart, valueStart + length));
    offset = valueStart + length;
  }
  return fields;
}

test("uses the standard CRC-16/CCITT-FALSE checksum", () => {
  assert.equal(crc16("123456789"), "29B1");
});

test("creates a Pix payload with the cart amount and configured key", () => {
  const payload = createPayload(2, "RUFTEST123");
  assert.equal(payload.slice(-4), crc16(payload.slice(0, -4)));

  const fields = readFields(payload.slice(0, -8));
  assert.equal(fields.get("00"), "01");
  assert.equal(fields.get("01"), "11");
  assert.equal(fields.get("52"), "0000");
  assert.equal(fields.get("53"), "986");
  assert.equal(fields.get("54"), "2.00");
  assert.equal(fields.get("58"), "BR");

  const accountInfo = readFields(fields.get("26"));
  assert.equal(accountInfo.get("00"), "BR.GOV.BCB.PIX");
  assert.equal(accountInfo.get("01"), key);
  assert.equal(readFields(fields.get("62")).get("05"), "RUFTEST123");
});

test("rejects invalid amounts and transaction IDs", () => {
  assert.throws(() => createPayload(0, "RUFTEST123"), RangeError);
  assert.throws(() => createPayload(1, "invalid txid"), TypeError);
});
