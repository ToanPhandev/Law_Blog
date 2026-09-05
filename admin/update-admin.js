const { loadEnvConfig } = require('@next/env');
const path = require('path');

// Load .env automatically like Next.js does
loadEnvConfig(__dirname);

const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function updateAdmin() {
  const email = process.env.INITIAL_SUPERADMIN_EMAIL;
  const password = process.env.INITIAL_SUPERADMIN_PASSWORD;

  if (!email || !password) {
    console.error("❌ Không tìm thấy INITIAL_SUPERADMIN_EMAIL hoặc INITIAL_SUPERADMIN_PASSWORD trong file .env!");
    process.exit(1);
  }

  try {
    const admins = await prisma.user.findMany({ where: { role: "SUPERADMIN" } });
    const hashedPassword = await bcrypt.hash(password, 10);

    if (admins.length === 0) {
      console.log("⚠️ Không có tài khoản SUPERADMIN nào cũ. Tiến hành tạo mới...");
      await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          name: "Quản trị viên Hệ thống",
          role: "SUPERADMIN",
          status: "APPROVED"
        }
      });
      console.log(`✅ Đã tạo mới SUPERADMIN với email: ${email}`);
    } else {
      // Cập nhật tài khoản admin đầu tiên tìm thấy
      const adminId = admins[0].id;
      const oldEmail = admins[0].email;
      await prisma.user.update({
        where: { id: adminId },
        data: {
          email,
          password: hashedPassword
        }
      });
      console.log(`✅ Đã cập nhật thành công tài khoản SUPERADMIN!`);
      console.log(`   Email cũ: ${oldEmail} -> Email mới: ${email}`);
    }
  } catch (error) {
    console.error("❌ Lỗi khi cập nhật cơ sở dữ liệu:", error);
  } finally {
    await prisma.$disconnect();
  }
}

updateAdmin();
