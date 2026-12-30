import prisma from "@/lib/prisma";
import { Comment, User } from "@prisma/client";
import { Pagination } from "./types";

// Comments are sent to every visitor's browser, so never include the whole User row: it has the email address.
export const publicUser = { select: { id: true, name: true, username: true, image: true } } as const;

export type IComment = Comment & {
  user: Pick<User, "id" | "name" | "username" | "image"> | null,
  _count: {
    replies: number;
  }
}

class CommentService {
  async createComment(
    content: string,
    blogPostId: number,
    parentCommentId?: string,
    userId?: string
  ): Promise<IComment> {
    return prisma.comment.create({
      data: {
        content,
        blogPostId,
        userId,
        parentCommentId
      },
      include: {
        user: publicUser,
        _count: {
          select: {
            replies: true,
          }
        },
      }
    });
  }

  async getCommentsByBlogPostId(blogPostId: number, pagination: Pagination): Promise<(IComment)[]> {
    return prisma.comment.findMany({
      where: {
        blogPostId,
        parentCommentId: null
      },
      include: {
        user: publicUser,
        _count: {
          select: {
            replies: true,
          }
        },
      },
      orderBy: {
        createdAt: "desc"
      },
      take: pagination.limit,
      skip: pagination.offset
    });
  }

  async getRepliesByCommentId(commentId: string, pagination: Pagination): Promise<(IComment)[]> {
    return prisma.comment.findMany({
      where: {
        parentCommentId: commentId
      },
      include: {
        user: publicUser,
        _count: {
          select: {
            replies: true,
          }
        },
      },
      orderBy: {
        createdAt: "desc"
      },
      take: pagination.limit,
      skip: pagination.offset
    });
  }

  async getCommentCountByBlogPostId(blogPostId: number): Promise<number> {
    return prisma.comment.count({
      where: {
        blogPostId,
        parentCommentId: null
      }
    })
  }

  async addUpvote(commentId: string) {
    return prisma.comment.update({
      where: {
        id: commentId
      },
      data: {
        upvotes: {
          increment: 1
        }
      }
    })
  }

  async addDownvote(commentId: string) {
    return prisma.comment.update({
      where: {
        id: commentId
      },
      data: {
        downvotes: {
          increment: 1
        }
      }
    })
  }

}

const commentService = new CommentService();
export default commentService;

