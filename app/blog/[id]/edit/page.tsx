import { notFound } from "next/navigation";
import { auth } from "@/auth";
import blogPostService from "@/db/blogpost.service";
import BlogPostForm from "../../blog-post-form";

export default async function Edit({ params }: { params: Promise<{ id: string }> }) {
    // The form gets the whole post, author row included, so only the admin may load it.
    const session = await auth();
    if (session?.user?.role !== "admin") notFound();
    const postId = (await params).id;

    const post = await blogPostService.getBlogPostById(parseInt(postId));
    return <BlogPostForm post={post} />;
}
