import { NextResponse } from 'next/server'
import { incrementPostView } from '@/lib/posts'

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as { slug?: unknown } | null
    const rawSlug = typeof body?.slug === 'string' ? body.slug.trim() : ''

    if (!rawSlug || rawSlug.length > 300) {
      return NextResponse.json({ ok: false, error: 'Invalid slug' }, { status: 400 })
    }

    await incrementPostView(rawSlug)
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Lỗi API tăng lượt xem:', error)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
