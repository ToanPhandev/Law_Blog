import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getPostTaxonomies } from "@/app/actions/post";
import { PostForm } from "@/components/posts/PostForm";

export const metadata = {
  title: "Soạn bài viết mới - Công Nhân Pháp Lý Admin",
};

export default async function NewPostPage() {
  const session = await auth();
  if (!session?.user?.email) {
    redirect("/");
  }

  const taxonomies = await getPostTaxonomies();

  return (
    <div>
      <PostForm taxonomies={taxonomies} />
    </div>
  );
}
