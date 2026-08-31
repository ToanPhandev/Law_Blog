import nodemailer from 'nodemailer';

// Kiểm tra xem đã có đủ biến môi trường chưa
const emailUser = process.env.GMAIL_USER;
const emailPass = process.env.GMAIL_APP_PASSWORD;

if (!emailUser || !emailPass) {
  console.warn("Cảnh báo: Thiếu GMAIL_USER hoặc GMAIL_APP_PASSWORD trong file .env");
}

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: emailUser,
    pass: emailPass,
  },
});

export async function sendPasswordResetEmail(to: string, token: string) {
  // Lấy đường dẫn gốc của ứng dụng (VD: http://localhost:3000 hoặc domain thật)
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const resetLink = `${appUrl}/reset-password?token=${token}`;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-w-md; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px;">
      <h2 style="color: #1E3A8A; text-align: center;">Yêu cầu Đặt lại Mật khẩu</h2>
      <p style="color: #333; font-size: 16px;">Xin chào,</p>
      <p style="color: #333; font-size: 16px;">Hệ thống Law Blog vừa nhận được yêu cầu đặt lại mật khẩu cho tài khoản liên kết với email này.</p>
      <p style="color: #333; font-size: 16px;">Vui lòng nhấp vào nút bên dưới để tiến hành đổi mật khẩu mới. Liên kết này sẽ tự động hết hạn sau <strong>1 tiếng</strong>.</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetLink}" style="background-color: #1E3A8A; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">Đặt lại mật khẩu</a>
      </div>
      
      <p style="color: #666; font-size: 14px; margin-top: 20px;">Nếu nút bấm không hoạt động, bạn có thể copy và dán đường link sau vào trình duyệt:</p>
      <p style="word-break: break-all; color: #1E3A8A; font-size: 14px;">${resetLink}</p>
      
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="color: #999; font-size: 12px; text-align: center;">Nếu bạn không thực hiện yêu cầu này, xin vui lòng bỏ qua email này. Tài khoản của bạn vẫn an toàn.</p>
      <p style="color: #999; font-size: 12px; text-align: center;">© 2026 Law Blog Admin.</p>
    </div>
  `;

  const mailOptions = {
    from: `"Law Blog Admin" <${emailUser}>`,
    to,
    subject: "Yêu cầu Đặt lại Mật khẩu - Law Blog",
    html: htmlContent,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Email đặt lại mật khẩu đã được gửi:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Lỗi khi gửi email:", error);
    return { success: false, error };
  }
}
