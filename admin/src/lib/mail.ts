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

/**
 * Lấy Base URL chính xác cho bảng điều khiển Quản trị (Admin Panel)
 * Ưu tiên:
 * 1. ADMIN_URL hoặc NEXT_PUBLIC_ADMIN_URL (cấu hình môi trường tùy biến)
 * 2. Vercel deployment URL (nếu chạy trên Vercel staging / production)
 * 3. Fallback localhost với cổng cấu hình (mặc định 3001 cho Admin)
 */
export function getAdminUrl(): string {
  const explicitAdminUrl =
    process.env.ADMIN_URL ||
    process.env.NEXT_PUBLIC_ADMIN_URL ||
    process.env.NEXT_PUBLIC_SITE_URL;

  if (explicitAdminUrl) {
    return explicitAdminUrl.replace(/\/+$/, '');
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`.replace(/\/+$/, '');
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`.replace(/\/+$/, '');
  }

  const port = process.env.PORT || '3001';
  return `http://localhost:${port}`;
}

export interface EmailButtonOptions {
  text: string;
  href: string;
  variant?: 'default' | 'destructive';
}

/**
 * Hàm sinh nút bấm chuẩn hóa cho toàn bộ Email Client (Single Source of Truth)
 * Đồng bộ 100% quy chuẩn thiết kế với admin/src/components/ui/button.tsx:
 * - default: Nền Navy #0F2942, viền #0F2942, chữ trắng, bo góc 8px (rounded-lg), shadow-sm
 * - destructive: Nền Đỏ #DC2626 (red-600), viền #DC2626, chữ trắng, bo góc 8px
 */
export function renderEmailButton({ text, href, variant = 'default' }: EmailButtonOptions): string {
  const isDestructive = variant === 'destructive';
  const bgColor = isDestructive ? '#DC2626' : '#0F2942';
  const borderColor = isDestructive ? '#DC2626' : '#0F2942';
  const textColor = '#FFFFFF';
  const shadowColor = isDestructive ? 'rgba(220, 38, 38, 0.2)' : 'rgba(15, 41, 66, 0.2)';

  return `
    <div style="text-align: center; margin: 30px 0;">
      <!--[if mso]>
      <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${href}" style="height:44px;v-text-anchor:middle;width:240px;" arcsize="18%" stroke="f" fillcolor="${bgColor}">
        <w:anchorlock/>
        <center style="color:${textColor};font-family:Arial,sans-serif;font-size:15px;font-weight:600;">${text}</center>
      </v:roundrect>
      <![endif]-->
      <a href="${href}" 
         style="background-color: ${bgColor}; 
                color: ${textColor}; 
                border: 1px solid ${borderColor}; 
                padding: 12px 28px; 
                text-decoration: none; 
                border-radius: 8px; 
                font-weight: 600; 
                font-size: 15px; 
                letter-spacing: 0.3px; 
                display: inline-block; 
                box-shadow: 0 2px 5px ${shadowColor}; 
                mso-hide: all;">
        ${text}
      </a>
    </div>
  `.trim();
}

export async function sendPasswordResetEmail(to: string, token: string) {
  const adminUrl = getAdminUrl();
  const resetLink = `${adminUrl}/reset-password?token=${token}`;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #0F2942; text-align: center; margin-top: 0; font-size: 22px;">Yêu cầu Đặt lại Mật khẩu</h2>
      <p style="color: #334155; font-size: 15px; line-height: 1.6;">Xin chào,</p>
      <p style="color: #334155; font-size: 15px; line-height: 1.6;">Hệ thống Công Nhân Pháp Lý vừa nhận được yêu cầu đặt lại mật khẩu cho tài khoản liên kết với email này.</p>
      <p style="color: #334155; font-size: 15px; line-height: 1.6;">Vui lòng nhấp vào nút bên dưới để tiến hành đổi mật khẩu mới. Liên kết này sẽ tự động hết hạn sau <strong>1 tiếng</strong>.</p>
      
      ${renderEmailButton({ text: "Đặt lại mật khẩu", href: resetLink, variant: 'default' })}
      
      <p style="color: #64748b; font-size: 13px; margin-top: 20px;">Nếu nút bấm không hoạt động, bạn có thể sao chép và dán đường link sau vào trình duyệt:</p>
      <p style="word-break: break-all; color: #0F2942; font-size: 13px; background-color: #f1f5f9; padding: 10px; border-radius: 6px;">${resetLink}</p>
      
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
      <p style="color: #94a3b8; font-size: 12px; text-align: center;">Nếu bạn không thực hiện yêu cầu này, xin vui lòng bỏ qua email này. Tài khoản của bạn vẫn an toàn.</p>
      <p style="color: #94a3b8; font-size: 12px; text-align: center; margin-bottom: 0;">© 2026 Công Nhân Pháp Lý Admin.</p>
    </div>
  `;

  return sendMail(to, "Yêu cầu Đặt lại Mật khẩu - Công Nhân Pháp Lý", htmlContent);
}

export async function sendNewUserNotification(adminEmails: string[], newUser: { name: string; email: string }) {
  if (!adminEmails || adminEmails.length === 0) return { success: false, error: "No admins to notify" };

  const adminUrl = getAdminUrl();
  const dashboardLink = `${adminUrl}/dashboard/users`;
  const time = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #0F2942; text-align: center; margin-top: 0; font-size: 22px;">Người dùng mới đăng ký</h2>
      <p style="color: #334155; font-size: 15px; line-height: 1.6;">Xin chào Quản trị viên,</p>
      <p style="color: #334155; font-size: 15px; line-height: 1.6;">Hệ thống Công Nhân Pháp Lý vừa có một người dùng mới đăng ký tài khoản và đang chờ được phê duyệt.</p>
      
      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 16px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 4px 0; color: #334155; font-size: 14px;"><strong>Họ và tên:</strong> ${newUser.name}</p>
        <p style="margin: 4px 0; color: #334155; font-size: 14px;"><strong>Email:</strong> ${newUser.email}</p>
        <p style="margin: 4px 0; color: #334155; font-size: 14px;"><strong>Thời gian:</strong> ${time}</p>
      </div>

      <p style="color: #334155; font-size: 15px; line-height: 1.6;">Vui lòng truy cập vào bảng điều khiển để xem xét và cấp quyền truy cập cho người dùng này.</p>
      
      ${renderEmailButton({ text: "Kiểm tra ngay", href: dashboardLink, variant: 'default' })}
      
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
      <p style="color: #94a3b8; font-size: 12px; text-align: center; margin-bottom: 0;">Đây là email tự động từ hệ thống quản trị Công Nhân Pháp Lý.</p>
    </div>
  `;

  return sendMail(adminEmails, `[Công Nhân Pháp Lý] Tài khoản mới cần duyệt: ${newUser.name}`, htmlContent);
}

// 1. Mẫu Email: Phân quyền & Giám sát (Cho Người dùng và Admin)
export async function sendRoleChangeNotification(
  user: { name: string, email: string },
  oldRole: string,
  newRole: string,
  adminEmails: string[],
  actionBy: string,
  notifyUser: boolean = true
) {
  const adminUrl = getAdminUrl();
  const time = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
  
  // 1.1 Gửi cho người dùng bị đổi quyền
  if (notifyUser) {
    const userHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #0F2942; text-align: center; margin-top: 0; font-size: 22px;">Cập nhật Chức vụ</h2>
        <p style="color: #334155; font-size: 15px; line-height: 1.6;">Xin chào ${user.name},</p>
        <p style="color: #334155; font-size: 15px; line-height: 1.6;">Chức vụ của bạn trên hệ thống Công Nhân Pháp Lý vừa được ban quản trị thay đổi.</p>
        
        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 16px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 4px 0; color: #334155; font-size: 14px;"><strong>Chức vụ cũ:</strong> ${oldRole}</p>
          <p style="margin: 4px 0; color: #334155; font-size: 14px;"><strong>Chức vụ mới:</strong> <span style="color: #0F2942; font-weight: bold;">${newRole}</span></p>
          <p style="margin: 4px 0; color: #334155; font-size: 14px;"><strong>Thời gian cập nhật:</strong> ${time}</p>
        </div>

        ${renderEmailButton({ text: "Đăng nhập vào Hệ thống", href: adminUrl, variant: 'default' })}
      </div>
    `;
    sendMail(user.email, `[Công Nhân Pháp Lý] Cập nhật chức vụ của bạn`, userHtml);
  }

  // 1.2 Gửi cho tập thể Admin (Audit Log)
  if (adminEmails && adminEmails.length > 0) {
    const adminHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #C29B38; text-align: center; margin-top: 0; font-size: 22px;">Nhật ký Kiểm toán (Audit Log)</h2>
        <p style="color: #334155; font-size: 15px; line-height: 1.6;">Hệ thống ghi nhận một sự thay đổi quyền hạn người dùng:</p>
        
        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 16px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 4px 0; color: #334155; font-size: 14px;"><strong>Người thực hiện:</strong> ${actionBy}</p>
          <p style="margin: 4px 0; color: #334155; font-size: 14px;"><strong>Tài khoản bị thay đổi:</strong> ${user.name} (${user.email})</p>
          <p style="margin: 4px 0; color: #334155; font-size: 14px;"><strong>Chi tiết:</strong> Từ ${oldRole} ➔ ${newRole}</p>
          <p style="margin: 4px 0; color: #334155; font-size: 14px;"><strong>Thời gian:</strong> ${time}</p>
        </div>
        
        ${renderEmailButton({ text: "Xem danh sách User", href: `${adminUrl}/dashboard/users`, variant: 'default' })}
      </div>
    `;
    sendMail(adminEmails, `[Kiểm toán nội bộ] Thông báo thay đổi quyền hạn`, adminHtml);
  }
}

// Mẫu Email: Khóa tài khoản khẩn cấp
export async function sendAccountLockedNotification(user: { name: string, email: string }) {
  const time = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #dc2626; text-align: center; margin-top: 0; font-size: 22px;">⚠️ Khóa Tài Khoản Khẩn Cấp</h2>
      <p style="color: #334155; font-size: 15px; line-height: 1.6;">Xin chào <strong>${user.name}</strong>,</p>
      <p style="color: #334155; font-size: 15px; line-height: 1.6;">Hệ thống Công Nhân Pháp Lý xác nhận tài khoản <strong>${user.email}</strong> của bạn đã được chuyển sang trạng thái <strong>ĐÃ KHÓA</strong> vào lúc <strong>${time}</strong> theo cơ chế bảo vệ khẩn cấp.</p>
      
      <div style="background-color: #fef2f2; border-left: 4px solid #dc2626; padding: 14px; border-radius: 0 6px 6px 0; margin: 20px 0;">
        <p style="margin: 0; color: #991b1b; font-size: 14px; font-weight: bold;">Tài khoản hiện đang được bảo vệ an toàn:</p>
        <p style="margin: 5px 0 0 0; color: #991b1b; font-size: 14px;">Mọi quyền đăng nhập và truy cập dữ liệu của tài khoản này đã được vô hiệu hóa tạm thời.</p>
      </div>

      <p style="color: #334155; font-size: 15px; line-height: 1.6;">Nếu bạn muốn khôi phục quyền truy cập, vui lòng liên hệ trực tiếp với Ban Quản Trị Hệ Thống (Superadmin).</p>
      
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
      <p style="color: #94a3b8; font-size: 12px; text-align: center; margin-bottom: 0;">© 2026 Công Nhân Pháp Lý Security Team.</p>
    </div>
  `;
  return sendMail(user.email, `[Bảo mật] Tài khoản của bạn đã được khóa khẩn cấp`, htmlContent);
}

// 2. Mẫu Email: Phê duyệt tài khoản
export async function sendAccountApprovalNotification(user: { name: string, email: string }) {
  const adminUrl = getAdminUrl();
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #0F2942; text-align: center; margin-top: 0; font-size: 22px;">Tài khoản đã được Phê duyệt!</h2>
      <p style="color: #334155; font-size: 15px; line-height: 1.6;">Xin chào ${user.name},</p>
      <p style="color: #334155; font-size: 15px; line-height: 1.6;">Chào mừng bạn đến với nền tảng Công Nhân Pháp Lý! Chúng tôi vui mừng thông báo rằng tài khoản của bạn đã được Ban quản trị phê duyệt thành công.</p>
      
      <p style="color: #334155; font-size: 15px; line-height: 1.6;"><strong>Hãy bắt đầu với 3 bước đơn giản:</strong></p>
      <ol style="color: #334155; font-size: 15px; line-height: 1.8; padding-left: 20px;">
        <li>Đăng nhập vào hệ thống quản trị.</li>
        <li>Cập nhật hồ sơ cá nhân và chuyên môn của bạn.</li>
        <li>Bắt đầu viết bài chia sẻ kiến thức đầu tiên!</li>
      </ol>
      
      ${renderEmailButton({ text: "Bắt đầu ngay", href: adminUrl, variant: 'default' })}

      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
      <p style="color: #94a3b8; font-size: 12px; text-align: center; margin-bottom: 0;">© 2026 Công Nhân Pháp Lý Admin.</p>
    </div>
  `;
  return sendMail(user.email, `[Công Nhân Pháp Lý] Chúc mừng! Tài khoản của bạn đã được phê duyệt`, htmlContent);
}

// 3. Mẫu Email: Cảnh báo Bảo mật (Security Alert)
export async function sendSecurityAlertEmail(user: { name: string, email: string }, action: string, lockToken: string) {
  const adminUrl = getAdminUrl();
  const lockLink = `${adminUrl}/lock-account?token=${lockToken}`;
  const time = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #dc2626; text-align: center; margin-top: 0; font-size: 22px;">⚠️ Cảnh báo Bảo mật</h2>
      <p style="color: #334155; font-size: 15px; line-height: 1.6;">Xin chào <strong>${user.name}</strong>,</p>
      <p style="color: #334155; font-size: 15px; line-height: 1.6;">Hệ thống bảo mật của chúng tôi vừa ghi nhận <strong>${action}</strong> của bạn đã được thay đổi thành công vào lúc <strong>${time}</strong>.</p>
      
      <p style="color: #334155; font-size: 15px; line-height: 1.6;"><em>Nếu bạn chính là người vừa thực hiện thay đổi này:</em> Bạn có thể an tâm bỏ qua email này. Tài khoản của bạn vẫn đang hoạt động bình thường.</p>
      
      <div style="background-color: #fef2f2; border-left: 4px solid #dc2626; padding: 15px; margin: 20px 0; border-radius: 0 6px 6px 0;">
        <p style="margin: 0; color: #991b1b; font-size: 15px; font-weight: bold;">🚨 NẾU ĐÓ KHÔNG PHẢI LÀ BẠN:</p>
        <p style="margin: 5px 0 0 0; color: #991b1b; font-size: 14px; line-height: 1.5;">Điều này có nghĩa là tài khoản của bạn đang có nguy cơ bị xâm nhập trái phép. Hãy bấm vào nút bên dưới để tiến hành Khóa tài khoản khẩn cấp.</p>
      </div>
      
      ${renderEmailButton({ text: "Khóa tài khoản ngay", href: lockLink, variant: 'destructive' })}
      
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
      <p style="color: #94a3b8; font-size: 12px; text-align: center; margin-bottom: 0;">Email này được tự động gửi từ hệ thống giám sát an ninh Công Nhân Pháp Lý.</p>
    </div>
  `;
  return sendMail(user.email, `⚠️ Báo động: Thay đổi thông tin tài khoản Công Nhân Pháp Lý`, htmlContent);
}

// Bọc khung HTML chuẩn UTF-8, Responsive và đồng bộ Brand Header cho email
export function wrapEmailHtml(content: string) {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
</head>
<body style="margin: 0; padding: 28px 12px; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <div style="max-width: 560px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(15, 41, 66, 0.08);">
    
    <!-- Brand Header Bar -->
    <div style="background-color: #0F2942; padding: 20px 24px; text-align: center; border-bottom: 3px solid #C29B38;">
      <span style="color: #F4D48B; font-size: 18px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; display: inline-block;">
        CÔNG NHÂN PHÁP LÝ
      </span>
      <div style="color: #94A3B8; font-size: 11px; margin-top: 3px; letter-spacing: 0.5px;">
        HỆ THỐNG QUẢN TRỊ TRUYỀN THÔNG & PHÁP LUẬT
      </div>
    </div>

    <!-- Email Body Content -->
    ${content}

  </div>
</body>
</html>`;
}

// Helper function để DRY
async function sendMail(to: string | string[], subject: string, html: string) {
  try {
    const info = await transporter.sendMail({
      from: `"Công Nhân Pháp Lý Admin" <${emailUser}>`,
      to,
      subject,
      html: wrapEmailHtml(html),
    });
    console.log(`Email '${subject}' đã được gửi:`, info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error(`Lỗi khi gửi email '${subject}':`, error);
    return { success: false, error };
  }
}
