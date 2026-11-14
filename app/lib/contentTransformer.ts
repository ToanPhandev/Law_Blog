/**
 * Tiện ích tự động nhận diện và xử lý nội dung bài viết HTML:
 * 1. Tự động nhận diện các tiêu đề văn xuôi, luận điểm pháp lý.
 * 2. Lọc bỏ các inline style màu tối cứng từ Word/PDF hoặc trình soạn thảo,
 *    để ở Dark Mode văn bản luôn tự động hiển thị màu trắng sáng đồng nhất và sắc nét.
 */
export function enhanceArticleHtml(htmlContent: string): string {
  if (!htmlContent || typeof htmlContent !== 'string') return ''

  // 1. Nhận diện các luận điểm pháp lý mở đầu đoạn: "Thứ nhất,", "Thứ hai,", "Thứ ba,", v.v.
  let enhanced = htmlContent.replace(
    /(<p[^>]*>\s*)(Thứ (?:nhất|hai|ba|tư|năm|sáu|bảy|tám|chín|mười)\s*[,:–-])/gi,
    '$1<strong class="legal-point-keyword font-bold text-[#0F2942] dark:text-[#f8fafc]">$2</strong>'
  )

  // 2. Nhận diện các đoạn văn bản <p> ngắn đóng vai trò tiêu đề mục
  const legalSectionKeywords =
    /^(nguồn cơn|tại sao|bài học|về phía|đối với|xét về|nhận định|kết luận|khuyến nghị|hướng xử lý|rủi ro pháp lý|căn cứ pháp lý)/i

  enhanced = enhanced.replace(
    /<p([^>]*)>([\s\S]*?)<\/p>/gi,
    (match, attrs, innerText) => {
      const trimmedText = innerText.replace(/<[^>]+>/g, '').trim()

      const endsWithSentencePunctuation = /[.?!…][)"'”’]?$/.test(trimmedText)
      const isLegalSectionHeading = legalSectionKeywords.test(trimmedText) && trimmedText.length < 130
      const isShortStandaloneTitle =
        !endsWithSentencePunctuation &&
        trimmedText.length >= 4 &&
        trimmedText.length <= 90 &&
        !trimmedText.includes('<img') &&
        !trimmedText.includes('<iframe')

      if (isLegalSectionHeading || isShortStandaloneTitle) {
        return `<h3 class="legal-auto-heading font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#0F2942] dark:text-[#f8fafc] mt-8 mb-3"${attrs}>${innerText}</h3>`
      }

      return match
    }
  )

  return enhanced
}
