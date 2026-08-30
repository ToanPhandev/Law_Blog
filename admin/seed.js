const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const email = "admin@lawblog.com";
  const password = "password123";
  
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
    console.log("Mật khẩu: " + password);
  } else {
    console.log("Tài khoản SUPERADMIN đã tồn tại!");
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
