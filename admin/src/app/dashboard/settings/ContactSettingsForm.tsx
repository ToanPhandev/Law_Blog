"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateSiteContactSettings, SiteContactSettingsInput } from "@/app/actions/settings";
import { 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Share2, 
  Save, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  Lock
} from "lucide-react";

interface ContactSettingsFormProps {
  initialSettings: SiteContactSettingsInput;
  isSuperAdmin: boolean;
}

export function ContactSettingsForm({ initialSettings, isSuperAdmin }: ContactSettingsFormProps) {
  const [formData, setFormData] = useState<SiteContactSettingsInput>({
    siteName: initialSettings.siteName || "",
    description: initialSettings.description || "",
    address: initialSettings.address || "",
    phone: initialSettings.phone || "",
    email: initialSettings.email || "",
    officeHours: initialSettings.officeHours || "",
    facebook: initialSettings.facebook || "",
    linkedin: initialSettings.linkedin || "",
    youtube: initialSettings.youtube || "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) return;

    setIsLoading(true);
    setNotification(null);

    try {
      const res = await updateSiteContactSettings(formData);
      if (res.error) {
        setNotification({ type: "error", message: res.error });
      } else {
        setNotification({
          type: "success",
          message: "Đã cập nhật thông tin liên hệ chung thành công!",
        });
      }
    } catch {
      setNotification({
        type: "error",
        message: "Lỗi kết nối máy chủ khi lưu thông tin.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#0f1a26] rounded-xl shadow-xs border border-gray-200 dark:border-[#1c2a3a] p-6 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-gray-100 dark:border-[#1c2a3a]">
        <div>
          <h2 className="font-serif text-base font-bold text-[#0f2942] dark:text-slate-50 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#0f2942] dark:text-[#f4d48b]" />
            Thông tin Liên hệ chung (Hiển thị ngoài Website)
          </h2>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
            Cấu hình thông tin văn phòng và mạng xã hội. Các mục để trống sẽ tự động ẩn ở phía độc giả để bố cục luôn cân đối.
          </p>
        </div>

        {!isSuperAdmin && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60 rounded-lg text-xs font-medium">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            Chỉ SUPERADMIN mới có quyền sửa
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        {/* Nhóm 1: Nhận diện & Giới thiệu */}
        <div className="space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0f2942] dark:text-[#f4d48b]">
            1. Tên Đơn vị & Giới thiệu
          </h3>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1">
                Tên Blog / Văn phòng luật
              </label>
              <Input
                name="siteName"
                value={formData.siteName || ""}
                onChange={handleChange}
                placeholder="VD: Công Nhân Pháp Lý"
                disabled={!isSuperAdmin || isLoading}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1">
                Lời giới thiệu ngắn (Slogan / Mô tả ở chân trang)
              </label>
              <textarea
                name="description"
                rows={2}
                value={formData.description || ""}
                onChange={handleChange}
                placeholder="VD: Nơi chia sẻ góc nhìn pháp lý chuyên sâu, tối giản và khách quan..."
                disabled={!isSuperAdmin || isLoading}
                className="flex w-full rounded-lg border border-gray-300 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-gray-900 dark:text-slate-50 shadow-sm shadow-black/5 dark:shadow-black/20 focus-visible:border-gray-900 dark:focus-visible:border-slate-400 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-gray-900/20 dark:focus-visible:ring-slate-400/20 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
          </div>
        </div>

        {/* Nhóm 2: Thông tin văn phòng & Liên lạc */}
        <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-[#1c2a3a]">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0f2942] dark:text-[#f4d48b]">
            2. Địa chỉ & Kênh liên lạc
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gray-400 dark:text-slate-500" />
                Địa chỉ văn phòng
              </label>
              <Input
                name="address"
                value={formData.address || ""}
                onChange={handleChange}
                placeholder="VD: Tầng 5, Tòa nhà Văn phòng, TP. Hồ Chí Minh"
                disabled={!isSuperAdmin || isLoading}
              />
            </div>

            <div>
              <label className="text-xs font-medium text-gray-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-gray-400 dark:text-slate-500" />
                Số điện thoại Hotline
              </label>
              <Input
                name="phone"
                value={formData.phone || ""}
                onChange={handleChange}
                placeholder="VD: 0901.234.567"
                disabled={!isSuperAdmin || isLoading}
              />
            </div>

            <div>
              <label className="text-xs font-medium text-gray-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-gray-400 dark:text-slate-500" />
                Hòm thư Email
              </label>
              <Input
                type="email"
                name="email"
                value={formData.email || ""}
                onChange={handleChange}
                placeholder="VD: lienhe@congnhanphaply.vn"
                disabled={!isSuperAdmin || isLoading}
              />
            </div>

            <div>
              <label className="text-xs font-medium text-gray-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-gray-400 dark:text-slate-500" />
                Thời gian làm việc
              </label>
              <Input
                name="officeHours"
                value={formData.officeHours || ""}
                onChange={handleChange}
                placeholder="VD: T2 - T6: 08:00 - 17:30"
                disabled={!isSuperAdmin || isLoading}
              />
            </div>
          </div>
        </div>

        {/* Nhóm 3: Mạng xã hội */}
        <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-[#1c2a3a]">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0f2942] dark:text-[#f4d48b] flex items-center gap-1.5">
            <Share2 className="w-3.5 h-3.5" />
            3. Kênh Mạng xã hội (Bỏ trống nếu không dùng)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1">
                Facebook
              </label>
              <Input
                name="facebook"
                value={formData.facebook || ""}
                onChange={handleChange}
                placeholder="https://facebook.com/..."
                disabled={!isSuperAdmin || isLoading}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1">
                LinkedIn
              </label>
              <Input
                name="linkedin"
                value={formData.linkedin || ""}
                onChange={handleChange}
                placeholder="https://linkedin.com/in/..."
                disabled={!isSuperAdmin || isLoading}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1">
                YouTube
              </label>
              <Input
                name="youtube"
                value={formData.youtube || ""}
                onChange={handleChange}
                placeholder="https://youtube.com/@..."
                disabled={!isSuperAdmin || isLoading}
              />
            </div>
          </div>
        </div>

        {/* Thông báo kết quả */}
        {notification && (
          <div
            className={`p-3 rounded-lg text-sm flex items-center gap-2.5 transition-all ${
              notification.type === "success"
                ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60"
                : "bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800/60"
            }`}
          >
            {notification.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
            )}
            <span>{notification.message}</span>
          </div>
        )}

        {/* Nút hành động */}
        {isSuperAdmin && (
          <div className="pt-2 flex justify-end">
            <Button
              type="submit"
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Đang lưu...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Lưu thay đổi</span>
                </>
              )}
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}
