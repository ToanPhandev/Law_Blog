import { redirect } from 'next/navigation'

export default async function CategoryPaginationRedirect(props: {
  params: Promise<{ category: string; page: string }>
}) {
  const params = await props.params
  redirect(`/categories/${params.category}?page=${params.page}`)
}
