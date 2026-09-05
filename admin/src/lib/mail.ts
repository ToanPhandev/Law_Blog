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

const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export async function sendPasswordResetEmail(to: string, token: string) {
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

  return sendMail(to, "Yêu cầu Đặt lại Mật khẩu - Law Blog", htmlContent);
}

export async function sendNewUserNotification(adminEmails: string[], newUser: { name: string; email: string }) {
  if (!adminEmails || adminEmails.length === 0) return { success: false, error: "No admins to notify" };

  const dashboardLink = `${appUrl}/dashboard/users`;
  const time = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-w-md; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px;">
      <h2 style="color: #1E3A8A; text-align: center;">Người dùng mới đăng ký</h2>
      <p style="color: #333; font-size: 16px;">Xin chào Quản trị viên,</p>
      <p style="color: #333; font-size: 16px;">Hệ thống Law Blog vừa có một người dùng mới đăng ký tài khoản và đang chờ được phê duyệt.</p>
      
      <div style="background-color: #f8fafc; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 5px 0;"><strong>Họ và tên:</strong> ${newUser.name}</p>
        <p style="margin: 5px 0;"><strong>Email:</strong> ${newUser.email}</p>
        <p style="margin: 5px 0;"><strong>Thời gian:</strong> ${time}</p>
      </div>

      <p style="color: #333; font-size: 16px;">Vui lòng truy cập vào bảng điều khiển để xem xét và cấp quyền truy cập cho người dùng này.</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${dashboardLink}" style="background-color: #1E3A8A; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">Kiểm tra ngay</a>
      </div>
      
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="color: #999; font-size: 12px; text-align: center;">Đây là email tự động từ hệ thống quản trị Law Blog.</p>
    </div>
  `;

  return sendMail(adminEmails, `[Law Blog] Tài khoản mới cần duyệt: ${newUser.name}`, htmlContent);
}

// 1. Mẫu Email: Phân quyền & Giám sát (Cho Người dùng và Admin)
export async function sendRoleChangeNotification(user: { name: string, email: string }, oldRole: string, newRole: string, adminEmails: string[], actionBy: string) {
  const time = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
  
  // 1.1 Gửi cho người dùng bị đổi quyền
  const userHtml = `
    <div style="font-family: Arial, sans-serif; max-w-md; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px;">
      <h2 style="color: #1E3A8A; text-align: center;">Cập nhật Chức vụ</h2>
      <p style="color: #333; font-size: 16px;">Xin chào ${user.name},</p>
      <p style="color: #333; font-size: 16px;">Chức vụ của bạn trên hệ thống Law Blog vừa được ban quản trị thay đổi.</p>
      
      <div style="background-color: #f8fafc; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 5px 0;"><strong>Chức vụ cũ:</strong> ${oldRole}</p>
        <p style="margin: 5px 0;"><strong>Chức vụ mới:</strong> <span style="color: #1E3A8A; font-weight: bold;">${newRole}</span></p>
        <p style="margin: 5px 0;"><strong>Thời gian cập nhật:</strong> ${time}</p>
      </div>

      <div style="text-align: center; margin: 30px 0;">
        <a href="${appUrl}" style="background-color: #1E3A8A; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">Đăng nhập vào Hệ thống</a>
      </div>
    </div>
  `;
  sendMail(user.email, `[Law Blog] Cập nhật chức vụ của bạn`, userHtml);

  // 1.2 Gửi cho tập thể Admin (Audit Log)
  if (adminEmails && adminEmails.length > 0) {
    const adminHtml = `
      <div style="font-family: Arial, sans-serif; max-w-md; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px;">
        <h2 style="color: #eab308; text-align: center;">Nhật ký Kiểm toán (Audit Log)</h2>
        <p style="color: #333; font-size: 16px;">Hệ thống ghi nhận một sự thay đổi quyền hạn người dùng:</p>
        
        <div style="background-color: #f8fafc; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 5px 0;"><strong>Người thực hiện:</strong> ${actionBy}</p>
          <p style="margin: 5px 0;"><strong>Tài khoản bị thay đổi:</strong> ${user.name} (${user.email})</p>
          <p style="margin: 5px 0;"><strong>Chi tiết:</strong> Từ ${oldRole} ➔ ${newRole}</p>
          <p style="margin: 5px 0;"><strong>Thời gian:</strong> ${time}</p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${appUrl}/dashboard/users" style="background-color: #eab308; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">Xem danh sách User</a>
        </div>
      </div>
    `;
    sendMail(adminEmails, `[Kiểm toán nội bộ] Thông báo thay đổi quyền hạn`, adminHtml);
  }
}

// 2. Mẫu Email: Phê duyệt tài khoản
export async function sendAccountApprovalNotification(user: { name: string, email: string }) {
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-w-md; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px;">
      <h2 style="color: #16a34a; text-align: center;">Tài khoản đã được Phê duyệt!</h2>
      <p style="color: #333; font-size: 16px;">Xin chào ${user.name},</p>
      <p style="color: #333; font-size: 16px;">Chào mừng bạn đến với nền tảng Law Blog! Chúng tôi vui mừng thông báo rằng tài khoản của bạn đã được Ban quản trị phê duyệt thành công.</p>
      
      <p style="color: #333; font-size: 16px;"><strong>Hãy bắt đầu với 3 bước đơn giản:</strong></p>
      <ol style="color: #333; font-size: 16px;">
        <li>Đăng nhập vào hệ thống.</li>
        <li>Cập nhật hồ sơ cá nhân và chuyên môn của bạn.</li>
        <li>Bắt đầu viết bài chia sẻ kiến thức đầu tiên!</li>
      </ol>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${appUrl}" style="background-color: #16a34a; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">Bắt đầu ngay</a>
      </div>
    </div>
  `;
  return sendMail(user.email, `[Law Blog] Chúc mừng! Tài khoản của bạn đã được phê duyệt`, htmlContent);
}

// 3. Mẫu Email: Cảnh báo Bảo mật (Security Alert)
export async function sendSecurityAlertEmail(user: { name: string, email: string }, action: string, lockToken: string) {
  const lockLink = `${appUrl}/lock-account?token=${lockToken}`;
  const time = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-w-md; margin: 0 auto; padding: 20px; border: 1px solid #ef4444; border-radius: 10px;">
      <h2 style="color: #dc2626; text-align: center;">⚠️ Cảnh báo Bảo mật</h2>
      <p style="color: #333; font-size: 16px;">Xin chào <strong>${user.name}</strong>,</p>
      <p style="color: #333; font-size: 16px;">Hệ thống bảo mật của chúng tôi vừa ghi nhận <strong>${action}</strong> của bạn đã được thay đổi thành công vào lúc <strong>${time}</strong>.</p>
      
      <p style="color: #333; font-size: 16px;"><em>Nếu bạn chính là người vừa thực hiện thay đổi này:</em> Bạn có thể an tâm bỏ qua email này. Tài khoản của bạn vẫn đang hoạt động bình thường.</p>
      
      <div style="background-color: #fef2f2; border-left: 4px solid #dc2626; padding: 15px; margin: 20px 0;">
        <p style="margin: 0; color: #991b1b; font-size: 16px; font-weight: bold;">🚨 NẾU ĐÓ KHÔNG PHẢI LÀ BẠN:</p>
        <p style="margin: 5px 0 0 0; color: #991b1b;">Điều này có nghĩa là tài khoản của bạn đang bị người lạ xâm nhập trái phép. Hãy bấm vào nút bên dưới để tiến hành Khóa tài khoản khẩn cấp.</p>
      </div>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${lockLink}" style="background-color: #dc2626; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">Bấm vào đây để Khóa tài khoản ngay</a>
      </div>
      
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="color: #999; font-size: 12px; text-align: center;">Email này được tự động gửi từ hệ thống giám sát an ninh Law Blog.</p>
    </div>
  `;
  return sendMail(user.email, `⚠️ Báo động: Thay đổi thông tin tài khoản Law Blog`, htmlContent);
}

// Helper function để DRY
async function sendMail(to: string | string[], subject: string, html: string) {
  try {
    const info = await transporter.sendMail({
      from: `"Law Blog Admin" <${emailUser}>`,
      to,
      subject,
      html,
    });
    console.log(`Email '${subject}' đã được gửi:`, info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error(`Lỗi khi gửi email '${subject}':`, error);
    return { success: false, error };
  }
}
