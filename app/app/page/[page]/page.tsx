import { redirect } from 'next/navigation'

export default async function Page(props: { params: Promise<{ page: string }> }) {
  const params = await props.params
  const pageNumber = parseInt(params.page, 10)

  if (isNaN(pageNumber) || pageNumber <= 1) {
    redirect('/')
  }

  redirect(`/?page=${pageNumber}`)
}
