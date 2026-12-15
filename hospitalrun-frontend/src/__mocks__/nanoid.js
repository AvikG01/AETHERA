const crypto = require('crypto')

const urlAlphabet = 'useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict'

function random(bytes) {
  return crypto.randomBytes(bytes)
}

function customRandom(alphabet, defaultSize, getRandom) {
  const mask = (2 << Math.floor(Math.log(alphabet.length - 1) / Math.LN2)) - 1
  const step = Math.ceil((1.6 * mask * defaultSize) / alphabet.length)

  return (size = defaultSize) => {
    let id = ''
    while (true) {
      const bytes = getRandom(step)
      let i = step
      while (i--) {
        id += alphabet[bytes[i] & mask] || ''
        if (id.length === size) return id
      }
    }
  }
}

function customAlphabet(alphabet, defaultSize = 21) {
  return customRandom(alphabet, defaultSize, random)
}

function nanoid(size = 21) {
  return customRandom(urlAlphabet, size, random)()
}

module.exports = {
  nanoid,
  customAlphabet,
  customRandom,
  urlAlphabet,
  random,
}
