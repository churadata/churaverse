import { styleText } from 'node:util'
import cors from 'cors'
import express from 'express'
import { AccessToken } from 'livekit-server-sdk'

if (process.env.LIVEKIT_API_KEY == null || process.env.LIVEKIT_API_SECRET == null) {
  console.error(styleText('red', 'Error: No value set for LIVEKIT_API_KEY or LIVEKIT_API_SECRET'))
}

const apiKey = process.env.LIVEKIT_API_KEY
const apiSecret = process.env.LIVEKIT_API_SECRET

async function getAccessToken(roomName: string, userName: string, displayName?: string): Promise<string> {
  const resolvedName = displayName !== undefined && displayName.trim() !== '' ? displayName.trim() : userName
  const at = new AccessToken(apiKey, apiSecret, {
    identity: userName,
    name: resolvedName,
  })
  at.addGrant({
    roomJoin: true,
    room: roomName,
    canPublish: true,
    canSubscribe: true,
  })
  return await at.toJwt()
}

const app = express()
const port = process.env.PORT ?? 12150
const corsOptions: cors.CorsOptions = {
  origin: process.env.ALLOW_ORIGIN,
}

app.use(cors(corsOptions))

app.get('/', async (req, res) => {
  const { roomName, userName, displayName } = req.query

  if (typeof roomName !== 'string' || typeof userName !== 'string') {
    res.status(400).send('400 Bad Request')
    return
  }

  const token = await getAccessToken(roomName, userName, typeof displayName === 'string' ? displayName : undefined)
  res.json({ token })
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
