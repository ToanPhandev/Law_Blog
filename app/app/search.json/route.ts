import { NextResponse } from 'next/server'
import { getSearchDocuments } from '@/lib/posts'

export const dynamic = 'force-dynamic'

export async function GET() {
  const documents = await getSearchDocuments()
  return NextResponse.json(documents, {
    headers: {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  })
}
