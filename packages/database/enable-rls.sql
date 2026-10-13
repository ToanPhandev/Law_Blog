-- ====================================================================
-- Script kích hoạt Row Level Security (RLS) cho CSDL Law_Blog (Supabase)
-- Mục đích: Khắc phục cảnh báo rls_disabled_in_public từ Supabase Security Advisor
-- ====================================================================

-- 1. Bật RLS cho các bảng nghiệp vụ chính
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Post" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Category" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Tag" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "LegalDocument" ENABLE ROW LEVEL SECURITY;

-- 2. Bật RLS cho các bảng liên hệ, bản tin và bảo mật
ALTER TABLE "Contact" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Subscriber" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PasswordResetToken" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "EmergencyLockToken" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SiteSetting" ENABLE ROW LEVEL SECURITY;

-- 3. Bật RLS cho các bảng quan hệ nhiều-nhiều (Implicit Many-to-Many Prisma)
ALTER TABLE "_CategoryToPost" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "_PostToTag" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "_LegalDocumentToPost" ENABLE ROW LEVEL SECURITY;

-- Lưu ý: Không cần tạo policy mở công khai cho PostgREST (anon key).
-- Ứng dụng Blog và Admin kết nối CSDL qua Prisma ORM (role postgres/direct connection),
-- có đặc quyền BYPASSRLS nên hệ thống hoạt động bình thường 100% trong khi REST API bên ngoài bị khóa an toàn.
