import CryptoJS from 'crypto-js'
import { Blowfish } from 'egoroof-blowfish'

export const CRYPTO_METHODS = [
  {
    id: 'sha256',
    label: 'SHA-256',
    description: 'Односторонний хэш для анонимизации. Восстановление данных невозможно.',
    reversible: false,
  },
  {
    id: 'aes256',
    label: 'AES-256',
    description: 'Надёжное симметричное шифрование. Стандарт для защиты данных.',
    reversible: true,
  },
  {
    id: '3des',
    label: '3DES (Triple DES)',
    description: 'Тройное DES-шифрование. Совместимость с legacy-системами.',
    reversible: true,
  },
  {
    id: 'blowfish',
    label: 'Blowfish',
    description: 'Быстрый блочный шифр — оптимален для больших CSV-файлов. Обратимое шифрование.',
    reversible: true,
    fast: true,
  },
]

export function getMethodById(id) {
  return CRYPTO_METHODS.find((m) => m.id === id) ?? CRYPTO_METHODS[0]
}

export function generateSalt(length = 32) {
  const bytes = crypto.getRandomValues(new Uint8Array(length))
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

const PBKDF2_SALT = CryptoJS.enc.Utf8.parse('excel-encryption-v1')

function deriveKey(salt) {
  return CryptoJS.PBKDF2(salt, PBKDF2_SALT, {
    keySize: 256 / 32,
    iterations: 1000,
  }).toString()
}

function createBlowfish(key) {
  const trimmed = key.slice(0, 56)
  return new Blowfish(trimmed, Blowfish.MODE.ECB, Blowfish.PADDING.PKCS5)
}

function uint8ToBase64(bytes) {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}

function base64ToUint8(b64) {
  const binary = atob(b64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

export function createTransformer(salt, methodId, mode) {
  const key = deriveKey(salt)
  const blowfish = methodId === 'blowfish' ? createBlowfish(key) : null

  function encode(value) {
    const str = value == null ? '' : String(value)

    switch (methodId) {
      case 'sha256':
        return CryptoJS.SHA256(`${salt}:${str}`).toString(CryptoJS.enc.Hex)
      case 'aes256':
        return CryptoJS.AES.encrypt(str, key).toString()
      case '3des':
        return CryptoJS.TripleDES.encrypt(str, key).toString()
      case 'blowfish': {
        const encoded = blowfish.encode(str)
        return uint8ToBase64(encoded)
      }
      default:
        return str
    }
  }

  function decode(value) {
    const str = value == null ? '' : String(value)

    try {
      switch (methodId) {
        case 'aes256': {
          const bytes = CryptoJS.AES.decrypt(str, key)
          const result = bytes.toString(CryptoJS.enc.Utf8)
          if (!result) throw new Error('empty')
          return result
        }
        case '3des': {
          const bytes = CryptoJS.TripleDES.decrypt(str, key)
          const result = bytes.toString(CryptoJS.enc.Utf8)
          if (!result) throw new Error('empty')
          return result
        }
        case 'blowfish': {
          const bytes = base64ToUint8(str)
          const result = blowfish.decode(bytes, Blowfish.TYPE.STRING)
          if (!result) throw new Error('empty')
          return result
        }
        default:
          throw new Error('not reversible')
      }
    } catch {
      throw new Error('Не удалось расшифровать значение. Проверьте salt и метод.')
    }
  }

  return mode === 'encode' ? encode : decode
}

const CHUNK_SIZE = 1000

export async function transformTable(table, columns, salt, methodId, mode, onProgress) {
  const transform = createTransformer(salt, methodId, mode)
  const result = new Array(table.rows.length)

  for (let i = 0; i < table.rows.length; i++) {
    const row = { ...table.rows[i] }
    for (const col of columns) {
      row[col] = transform(row[col])
    }
    result[i] = row

    if (i > 0 && i % CHUNK_SIZE === 0) {
      onProgress?.(i / table.rows.length)
      await new Promise((r) => setTimeout(r, 0))
    }
  }

  onProgress?.(1)
  return result
}
