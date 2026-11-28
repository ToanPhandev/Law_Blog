const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const email = process.env.INITIAL_SUPERADMIN_EMAIL;
  const password = process.env.INITIAL_SUPERADMIN_PASSWORD;
  
  if (!email || !password) {
    console.error("Lỗi: Bạn chưa khai báo INITIAL_SUPERADMIN_EMAIL hoặc INITIAL_SUPERADMIN_PASSWORD trong file .env");
    process.exit(1);
  }
  
  const existingAdmin = await prisma.user.findUnique({ where: { email } });
  
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(password, 10);
    await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: "Quản trị viên Hệ thống",
        role: "SUPERADMIN",
        status: "APPROVED"
      }
    });
    console.log("Đã tạo thành công tài khoản SUPERADMIN đầu tiên!");
    console.log("Email: " + email);
    console.log("Mật khẩu đã được thiết lập từ biến môi trường INITIAL_SUPERADMIN_PASSWORD.");
  } else {
    console.log("Tài khoản SUPERADMIN đã tồn tại!");
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
