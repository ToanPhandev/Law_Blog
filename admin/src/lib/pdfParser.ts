import { getDocumentProxy, extractText } from 'unpdf'
import { generateSlug } from './slug'

export interface ParsedArticleResult {
  title: string
  slug: string
  excerpt: string
  contentHtml: string
  content: string
}

/**
 * Làm sạch và chuyển đổi văn bản PDF thành bài viết HTML có cấu trúc chuẩn TipTap
 */
export function convertRawTextToArticle(rawText: string, originalFileName?: string): ParsedArticleResult {
  if (!rawText || !rawText.trim()) {
    const fallbackTitle = (originalFileName || 'Bai-viet-tu-pdf').replace(/\.pdf$/i, '').trim()
    return {
      title: fallbackTitle,
      slug: generateSlug(fallbackTitle) || 'bai-viet-tu-pdf',
      excerpt: '',
      contentHtml: '<p>Tài liệu không có nội dung văn bản.</p>',
      content: '<p>Tài liệu không có nội dung văn bản.</p>',
    }
  }

  // 1. Tách dòng và làm sạch cơ bản
  const allLines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())

  const cleanedLines: string[] = []

  // Các mẫu lọc nhiễu lề trang / footer / header
  const pageNumberRegex = /^(trang|page)\s*\d+(\s*[\/\-]\s*\d+)?$/i
  const standAloneNumberRegex = /^\d{1,4}$/
  const nationalMottoRegex = /^(cộng hòa xã hội chủ nghĩa việt nam|độc lập\s*[-–]\s*tự do\s*[-–]\s*hạnh phúc|quốc hội|chính phủ)$/i
  const separatorLineRegex = /^[-–=_*]{3,}$/

  for (let i = 0; i < allLines.length; i++) {
    const line = allLines[i]
    if (!line) {
      cleanedLines.push('')
      continue
    }

    if (
      pageNumberRegex.test(line) ||
      standAloneNumberRegex.test(line) ||
      nationalMottoRegex.test(line) ||
      separatorLineRegex.test(line)
    ) {
      continue
    }

    cleanedLines.push(line)
  }

  // 2. Nhận diện Tiêu đề (Title)
  let title = ''
  let contentStartIndex = 0

  for (let i = 0; i < cleanedLines.length; i++) {
    const line = cleanedLines[i]
    if (line.length > 5) {
      // Dòng đầu tiên có ý nghĩa (bỏ qua nếu chỉ là ngày tháng)
      if (/^(ngày|hà nội,|tp\.|thành phố|số:)/i.test(line)) {
        continue
      }
      title = line
      contentStartIndex = i + 1
      break
    }
  }

  if (!title) {
    title = (originalFileName || 'Bài viết pháp lý từ PDF').replace(/\.pdf$/i, '').trim()
  }

  const slug = generateSlug(title) || 'bai-viet-tu-pdf'

  // 3. Nhận diện Đoạn tóm tắt (Excerpt)
  let excerpt = ''
  for (let i = contentStartIndex; i < cleanedLines.length; i++) {
    const line = cleanedLines[i]
    if (!line) continue

    // Nếu có dòng "Tóm tắt:" hoặc "Abstract:"
    if (/^(tóm tắt|abstract|mở đầu|dẫn nhập)[\s:–-]/i.test(line)) {
      excerpt = line.replace(/^(tóm tắt|abstract|mở đầu|dẫn nhập)[\s:–-]+/i, '').trim()
      // Nếu dòng tóm tắt chưa đủ dài, nối thêm dòng tiếp theo
      if (cleanedLines[i + 1] && cleanedLines[i + 1].length > 10) {
        excerpt += ' ' + cleanedLines[i + 1]
      }
      break
    }
  }

  // Nếu không có phần tóm tắt rõ ràng, lấy đoạn văn hoàn chỉnh đầu tiên sau tiêu đề
  if (!excerpt) {
    for (let i = contentStartIndex; i < cleanedLines.length; i++) {
      const line = cleanedLines[i]
      if (line && line.length > 40 && !/^[I|V|X\d]+[\.\)]/i.test(line) && !/^(điều|chương)/i.test(line)) {
        excerpt = line.slice(0, 280)
        break
      }
    }
  }

  // 4. Nhận diện Cấu trúc & Chuyển đổi thành HTML
  const htmlParts: string[] = []
  let currentParagraphLines: string[] = []
  let inList = false
  const listItems: string[] = []

  const flushParagraph = () => {
    if (currentParagraphLines.length > 0) {
      const text = currentParagraphLines.join(' ').trim()
      if (text) {
        htmlParts.push(`<p>${escapeHtml(text)}</p>`)
      }
      currentParagraphLines = []
    }
  }

  const flushList = () => {
    if (inList && listItems.length > 0) {
      htmlParts.push(`<ul>${listItems.map((li) => `<li>${escapeHtml(li)}</li>`).join('')}</ul>`)
      listItems.length = 0
      inList = false
    }
  }

  // Duyệt qua từng dòng nội dung
  for (let i = contentStartIndex; i < cleanedLines.length; i++) {
    const line = cleanedLines[i]

    if (!line) {
      flushParagraph()
      flushList()
      continue
    }

    // A. Nhận diện Tiêu đề H2 (Chữ số La Mã: I., II., III. hoặc PHẦN / CHƯƠNG)
    const h2Match = line.match(/^([IVXLCDM]+)[\.:\s\-]+(.*)/) || line.match(/^(PHẦN|CHƯƠNG)\s+([IVXLCDM\d]+)[\.:\s\-]+(.*)/i)
    if (h2Match && line.length < 150) {
      flushParagraph()
      flushList()
      htmlParts.push(`<h2><strong>${escapeHtml(line)}</strong></h2>`)
      continue
    }

    // B. Nhận diện Tiêu đề H3 (Điều luật: "Điều 1.", "Khoản 1.", "Mục 1." hoặc "1. Tiêu đề in hoa")
    const isArticle = /^(điều|khoản|mục)\s+\d+[\.:\s\-]/i.test(line)
    const isNumberedHeading = /^\d+(\.\d+)*[\.\)]\s+[A-ZÀ-Ỹ0-9]/.test(line) && line.length < 120
    const isAllCapsHeading = line === line.toUpperCase() && line.length > 3 && line.length < 90 && !/[.,;:!?]$/.test(line) && !/^\d+$/.test(line)

    if ((isArticle || isNumberedHeading || isAllCapsHeading) && line.length < 130) {
      flushParagraph()
      flushList()
      htmlParts.push(`<h3><strong>${escapeHtml(line)}</strong></h3>`)
      continue
    }

    // C. Nhận diện Danh sách (gạch đầu dòng: -, +, •, *, hoặc a), b), c))
    const listMatch = line.match(/^([•\-\+\*]|(?:[a-zA-Z\d]+[\)\.]))\s+(.*)/)
    if (listMatch) {
      flushParagraph()
      inList = true
      listItems.push(listMatch[2].trim())
      continue
    }

    // D. Dòng văn bản bình thường (Gom lại theo đoạn và tự động nhận diện ngắt đoạn)
    if (inList) {
      flushList()
    }

    currentParagraphLines.push(line)

    // Kiểm tra xem dòng hiện tại có phải là điểm kết thúc một đoạn văn tự nhiên không:
    const endsWithPunctuation = /[.?!:…][)"'”’]?$/.test(line)
    const nextLine = cleanedLines[i + 1] ? cleanedLines[i + 1].trim() : ''

    let shouldFlush = false
    if (endsWithPunctuation) {
      // 1. Kết thúc bằng dấu hai chấm (báo hiệu giải thích, danh mục hoặc đoạn tiếp theo)
      if (/[:]$/.test(line)) {
        shouldFlush = true
      }
      // 2. Dòng ngắn hơn lề trung bình (< 68 ký tự) - Dấu hiệu rõ ràng người soạn thảo ngắt đoạn trong PDF
      else if (line.length < 68) {
        shouldFlush = true
      }
      // 3. Dòng tiếp theo là từ mở đầu đoạn văn pháp lý điển hình
      else if (
        /^(theo đó|tuy nhiên|do đó|căn cứ|mặt khác|đồng thời|như vậy|thứ nhất|thứ hai|thứ ba|thứ tư|cụ thể|tóm lại|ngoài ra|bên cạnh đó|đáng chú ý|về vấn đề này|xét thấy|nhận định|kết luận)[\s,:]/i.test(
          nextLine
        )
      ) {
        shouldFlush = true
      }
      // 4. Dòng tiếp theo bắt đầu bằng chữ hoa hoặc dấu mở ngoặc kép
      else if (/^[“"«A-ZÀ-Ỹ0-9]/.test(nextLine) && line.length < 80) {
        shouldFlush = true
      }
    }

    if (shouldFlush) {
      flushParagraph()
    }
  }

  flushParagraph()
  flushList()

  const finalHtml = htmlParts.length > 0 ? htmlParts.join('\n') : '<p>Chưa có nội dung chi tiết.</p>'

  return {
    title,
    slug,
    excerpt,
    contentHtml: finalHtml,
    content: finalHtml,
  }
}

/**
 * Trích xuất trực tiếp buffer PDF thành cấu trúc bài viết
 */
export async function parsePdfBufferToArticle(
  buffer: Buffer | Uint8Array,
  fileName?: string
): Promise<ParsedArticleResult> {
  const uint8 = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer)
  const pdf = await getDocumentProxy(uint8)
  const { text } = await extractText(pdf, { mergePages: true })
  return convertRawTextToArticle(text, fileName)
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}
