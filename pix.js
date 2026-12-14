(function (global) {
  const key = "gabrielrufinopinheirodemelo@gmail.com";
  const merchantName = "RUFINO STORE";
  const merchantCity = "BRASIL";

  function field(tag, value) {
    const length = new TextEncoder().encode(value).length;
    if (length > 99) throw new RangeError(`Pix field ${tag} is too long.`);
    return `${tag}${String(length).padStart(2, "0")}${value}`;
  }

  function crc16(payload) {
    let crc = 0xffff;
    for (const byte of new TextEncoder().encode(payload)) {
      crc ^= byte << 8;
      for (let bit = 0; bit < 8; bit += 1) {
        crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
        crc &= 0xffff;
      }
    }
    return crc.toString(16).toUpperCase().padStart(4, "0");
  }

  function createPayload(amount, txid) {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new RangeError("Pix amount must be greater than zero.");
    }
    if (!/^[A-Z0-9]{1,25}$/.test(txid)) {
      throw new TypeError("Pix transaction ID must contain 1 to 25 letters or numbers.");
    }

    const accountInfo =
      field("00", "BR.GOV.BCB.PIX") + field("01", key);
    const additionalData = field("05", txid);
    const payload = [
      field("00", "01"),
      field("01", "11"),
      field("26", accountInfo),
      field("52", "0000"),
      field("53", "986"),
      field("54", amount.toFixed(2)),
      field("58", "BR"),
      field("59", merchantName),
      field("60", merchantCity),
      field("62", additionalData),
      "6304",
    ].join("");

    return `${payload}${crc16(payload)}`;
  }

  const pix = { key, createPayload, crc16 };
  if (typeof module !== "undefined" && module.exports) module.exports = pix;
  if (global) global.RufinoPix = pix;
})(typeof globalThis === "undefined" ? this : globalThis);
