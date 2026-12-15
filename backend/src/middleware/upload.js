import crypto from 'crypto'
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import express from 'express'
import { AppError } from '../utils/errorHandler.js'

// Absolute, so it does not depend on where the server is started from
export const UPLOAD_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../uploads')

// The website sends the photo as the plain request body (Content-Type: image/jpeg).
// It stays in memory until it has been checked, so nothing unchecked is ever
// written to the folder that we serve.
export const receivePhoto = express.raw({ type: 'image/jpeg', limit: '5mb' })

// Checks that the bytes really are a JPEG (the name and type are only claims) and
// leaves out the metadata blocks, where phones store the GPS position of a home.
export const cleanJpeg = (data) => {
  const bad = () => { throw new AppError('That file is not a JPEG photo', 400) }
  if (data.length < 4 || data[0] !== 0xff || data[1] !== 0xd8) bad()
  const parts = [data.subarray(0, 2)]
  let at = 2
  while (at + 4 <= data.length) {
    if (data[at] !== 0xff) bad()
    const marker = data[at + 1]
    if (marker === 0xff) { at++; continue } // padding
    const length = data.readUInt16BE(at + 2)
    if (length < 2 || at + 2 + length > data.length) bad()
    const metadata = (marker >= 0xe1 && marker <= 0xef && marker !== 0xe2 && marker !== 0xee) || marker === 0xfe // keeps colour profiles
    if (marker === 0xda) { // the picture itself runs from here to the end marker
      const end = data.lastIndexOf(Buffer.from([0xff, 0xd9]))
      if (end < at) bad()
      return Buffer.concat([...parts, data.subarray(at, end + 2)])
    }
    if (!metadata) parts.push(data.subarray(at, at + 2 + length))
    at += 2 + length
  }
  bad()
}

export const savePhoto = async (data) => {
  const name = `${crypto.randomUUID()}.jpg`
  const clean = cleanJpeg(data)
  await fs.mkdir(UPLOAD_DIR, { recursive: true })
  await fs.writeFile(path.join(UPLOAD_DIR, name), clean)
  return `/uploads/${name}`
}
