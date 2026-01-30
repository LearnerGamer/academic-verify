import CryptoJS from 'crypto-js'

function arrayBufferToWordArray(ab) {
  const u8 = new Uint8Array(ab)
  const words = []
  for (let i = 0; i < u8.length; i += 4) {
    words.push(
      ((u8[i] ?? 0) << 24) |
        ((u8[i + 1] ?? 0) << 16) |
        ((u8[i + 2] ?? 0) << 8) |
        (u8[i + 3] ?? 0)
    )
  }
  return CryptoJS.lib.WordArray.create(words, u8.length)
}

export async function sha256File(file) {
  const ab = await file.arrayBuffer()
  const wa = arrayBufferToWordArray(ab)
  return CryptoJS.SHA256(wa).toString(CryptoJS.enc.Hex)
}

