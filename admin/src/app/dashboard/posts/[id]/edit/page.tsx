import { auth } from "@/auth";
import { PrismaClient } from "@prisma/client";
import { notFound, redirect } from "next/navigation";
import { getPostTaxonomies } from "@/app/actions/post";
import { PostForm } from "@/components/posts/PostForm";

const prisma = new PrismaClient();

export const metadata = {
  title: "Chỉnh sửa bài viết - Law Blog Admin",
};

interface EditPostPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPostPage({ params }: EditPostPageProps) {
  const session = await auth();
  if (!session?.user?.email) {
    redirect("/");
  }

  const { id } = await params;

  const post = await prisma.post.findUnique({
    where: { id },
    include: {
      categories: { select: { name: true } },
      tags: { select: { name: true } },
      legalDocs: { select: { id: true, title: true } },
    },
  });

  if (!post) {
    notFound();
  }

  const userRole = (session.user as any)?.role;
  const userId = (session.user as any)?.id;

  // Kiểm tra quyền chỉnh sửa
  if (userRole !== "SUPERADMIN" && post.authorId !== userId) {
    redirect("/dashboard/posts");
  }

  const taxonomies = await getPostTaxonomies();

  return (
    <div>
      <PostForm
        initialData={{
          id: post.id,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          content: post.content,
          coverImage: post.coverImage,
          published: post.published,
          seoTitle: post.seoTitle,
          seoDescription: post.seoDescription,
          categories: post.categories,
          tags: post.tags,
          legalDocs: post.legalDocs,
        }}
        taxonomies={taxonomies}
      />
    </div>
  );
}
