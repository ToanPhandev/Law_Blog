import Link from 'next/link'
import { slug } from 'github-slugger'
interface Props {
  text: string
}

const Tag = ({ text }: Props) => {
  return (
    <Link
      href={`/tags/${slug(text)}`}
      className="mr-2 mb-2 inline-flex items-center rounded-full border border-[#c29b38]/30 bg-[#fdf4df] px-2.5 py-0.5 text-xs font-semibold text-[#85631e] transition-colors hover:bg-[#c29b38] hover:text-white dark:border-[#c29b38]/40 dark:bg-[#c29b38]/15 dark:text-[#f4d48b] dark:hover:bg-[#c29b38] dark:hover:text-[#080e15]"
    >
      #{text.split(' ').join('-')}
    </Link>
  )
}

export default Tag
