export default function PostLoading() {
  return (
    <article
      aria-busy="true"
      aria-label="Đang tải bài viết"
      className="mx-auto w-full max-w-[760px] min-w-0 animate-pulse pb-10 sm:pb-14"
    >
      {/* Chuyên mục */}
      <div className="mb-3.5 h-3.5 w-28 rounded bg-[#e2e8f0] dark:bg-[#1c2a3a]" />

      {/* Tiêu đề bài viết */}
      <div className="mb-2.5 h-7 w-full rounded bg-[#e2e8f0] sm:h-9 dark:bg-[#1c2a3a]" />
      <div className="mb-4 h-7 w-3/4 rounded bg-[#e2e8f0] sm:mb-5 sm:h-9 dark:bg-[#1c2a3a]" />

      {/* Khối tác giả & metadata */}
      <div className="mb-5 flex items-center gap-3 border-y border-[#e2e8f0] py-3 sm:mb-6 sm:py-3.5 dark:border-[#1c2a3a]">
        <div className="h-10 w-10 shrink-0 rounded-full bg-[#e2e8f0] dark:bg-[#1c2a3a]" />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="h-4 w-36 rounded bg-[#e2e8f0] dark:bg-[#1c2a3a]" />
          <div className="h-3 w-52 rounded bg-[#eef2f6] dark:bg-[#162230]" />
        </div>
      </div>

      {/* Ảnh bìa */}
      <div className="mb-6 aspect-video w-full rounded-[10px] border border-[#e2e8f0] bg-[#eef2f6] sm:mb-7 sm:rounded-xl dark:border-[#1c2a3a] dark:bg-[#0f2942]" />

      {/* Thân bài viết */}
      <div className="space-y-3.5">
        <div className="h-4 w-full rounded bg-[#e2e8f0] dark:bg-[#1c2a3a]" />
        <div className="h-4 w-11/12 rounded bg-[#e2e8f0] dark:bg-[#1c2a3a]" />
        <div className="h-4 w-full rounded bg-[#e2e8f0] dark:bg-[#1c2a3a]" />
        <div className="h-4 w-4/5 rounded bg-[#e2e8f0] dark:bg-[#1c2a3a]" />
        <div className="pt-2" />
        <div className="h-4 w-full rounded bg-[#eef2f6] dark:bg-[#162230]" />
        <div className="h-4 w-10/12 rounded bg-[#eef2f6] dark:bg-[#162230]" />
        <div className="h-4 w-3/5 rounded bg-[#eef2f6] dark:bg-[#162230]" />
      </div>
    </article>
  )
}
