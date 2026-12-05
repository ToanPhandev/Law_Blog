import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath, revalidateTag } from 'next/cache'

interface RevalidatePayload {
  tags?: unknown
  paths?: unknown
}

export async function POST(request: NextRequest) {
  const configuredSecret = process.env.REVALIDATE_SECRET?.trim()
  if (!configuredSecret) {
    return NextResponse.json({ error: 'REVALIDATE_SECRET is not configured' }, { status: 503 })
  }

  const headerSecret = request.headers.get('x-revalidate-secret')?.trim()
  const authHeader = request.headers.get('authorization')?.trim()
  const bearerSecret = authHeader?.startsWith('Bearer ')
    ? authHeader.slice('Bearer '.length).trim()
    : undefined

  if (headerSecret !== configuredSecret && bearerSecret !== configuredSecret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: RevalidatePayload = {}
  try {
    body = (await request.json()) as RevalidatePayload
  } catch {
    body = {}
  }

  const rawTags = Array.isArray(body.tags)
    ? body.tags.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    : []
  const rawPaths = Array.isArray(body.paths)
    ? body.paths.filter(
        (item): item is string => typeof item === 'string' && item.trim().startsWith('/')
      )
    : []

  const tags = Array.from(new Set(rawTags.map((t) => t.trim())))
  const paths = Array.from(new Set(rawPaths.map((p) => p.trim())))

  if (tags.length === 0 && paths.length === 0) {
    tags.push('posts')
  }

  for (const tag of tags) {
    revalidateTag(tag)
  }

  for (const path of paths) {
    revalidatePath(path)
  }

  return NextResponse.json({
    revalidated: true,
    tags,
    paths,
    timestamp: Date.now(),
  })
}
