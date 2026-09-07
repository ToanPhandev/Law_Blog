/**
 * Chuyển đổi chuỗi tiếng Việt có dấu thành slug chuẩn SEO (URL-friendly)
 * Ví dụ: "Bộ Luật Dân Sự 2026: Những Điểm Mới" -> "bo-luat-dan-su-2026-nhung-diem-moi"
 */
export function generateSlug(text: string): string {
  if (!text) return "";

  let str = text.toLowerCase();

  // Đổi ký tự có dấu thành không dấu
  str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, "a");
  str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, "e");
  str = str.replace(/ì|í|ị|ỉ|ĩ/g, "i");
  str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, "o");
  str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, "u");
  str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, "y");
  str = str.replace(/đ/g, "d");

  // Xóa các ký tự đặc biệt
  str = str.replace(/[^a-z0-9\s-]/g, "");

  // Thay khoảng trắng và dấu gạch dưới thành gạch ngang
  str = str.replace(/[\s_]+/g, "-");

  // Xóa các dấu gạch ngang liên tiếp
  str = str.replace(/-+/g, "-");

  // Xóa dấu gạch ngang ở đầu và cuối chuỗi
  str = str.replace(/^-+|-+$/g, "");

  return str;
}
