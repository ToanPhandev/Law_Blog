const { PrismaClient } = require("@prisma/client");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
if (!process.env.DATABASE_URL) {
  require("dotenv").config({ path: path.join(__dirname, "../../admin/.env") });
}

const prisma = new PrismaClient();

const tables = [
  "User",
  "Post",
  "Category",
  "Tag",
  "LegalDocument",
  "Contact",
  "Subscriber",
  "PasswordResetToken",
  "EmergencyLockToken",
  "SiteSetting",
  "_CategoryToPost",
  "_PostToTag",
  "_LegalDocumentToPost"
];

async function main() {
  console.log("=== BẮT ĐẦU KÍCH HOẠT ROW LEVEL SECURITY (RLS) ===");
  
  for (const table of tables) {
    try {
      await prisma.$executeRawUnsafe(`ALTER TABLE "${table}" ENABLE ROW LEVEL SECURITY;`);
      console.log(`[OK] Bật RLS thành công cho bảng: "${table}"`);
    } catch (err) {
      console.warn(`[WARN] Bảng "${table}": ${err.message}`);
    }
  }

  console.log("\n=== KIỂM TRA TRẠNG THÁI RLS CỦA CÁC BẢNG ===");
  const rlsStatus = await prisma.$queryRawUnsafe(`
    SELECT tablename, rowsecurity 
    FROM pg_tables 
    WHERE schemaname = 'public'
    ORDER BY tablename ASC;
  `);
  
  console.table(rlsStatus);
  console.log("=== HOÀN TẤT THIẾT LẬP RLS ===");
}

main()
  .catch((e) => {
    console.error("Lỗi thực thi:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
