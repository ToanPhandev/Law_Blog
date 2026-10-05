import { redirect } from 'next/navigation'

export default async function TagPaginationPage(props: {
  params: Promise<{ tag: string; page: string }>
}) {
  const params = await props.params
  redirect(`/tags/${params.tag}?page=${params.page}`)
}
