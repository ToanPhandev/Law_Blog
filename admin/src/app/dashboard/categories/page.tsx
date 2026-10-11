import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getCategoriesList } from "@/app/actions/category";
import { CategoryManagement } from "./CategoryManagement";

export const metadata = {
  title: "Quản lý Chuyên mục - Công Nhân Pháp Lý Admin",
};

export default async function CategoriesPage() {
  const session = await auth();
  if (!session?.user?.email) {
    redirect("/");
  }

  const role = (session.user as any)?.role;
  const categories = await getCategoriesList();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#0f2942] dark:text-slate-50">
            Quản lý Chuyên mục Pháp luật
          </h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
            Quản lý các phân loại lĩnh vực pháp lý, thêm mới hoặc điều chỉnh chuyên mục cho bài viết.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white dark:bg-[#0f1a26] px-4 py-2 rounded-lg border border-gray-200 dark:border-[#1c2a3a] shadow-xs transition-colors">
          <span className="text-sm font-medium text-gray-700 dark:text-slate-400">Tổng chuyên mục:</span>
          <span className="text-sm font-bold text-[#0f2942] dark:text-[#f4d48b]">{categories.length}</span>
        </div>
      </div>

      <CategoryManagement initialCategories={categories} userRole={role} />
    </div>
  );
}
