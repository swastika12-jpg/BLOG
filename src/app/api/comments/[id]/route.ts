import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function DELETE(req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = readDb();
    const commentIndex = db.comments.findIndex(c => c.id === id);

    if (commentIndex === -1) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }

    const comment = db.comments[commentIndex];
    const post = db.posts.find(p => p.id === comment.postId);

    // Permission check: comment author OR post author can delete comments
    const isCommentAuthor = comment.authorId === user.id;
    const isPostAuthor = post ? post.authorId === user.id : false;

    if (!isCommentAuthor && !isPostAuthor) {
      return NextResponse.json({
        error: 'Forbidden: You do not have permission to delete this comment',
      }, { status: 403 });
    }

    // Delete the comment
    db.comments.splice(commentIndex, 1);
    writeDb(db);

    return NextResponse.json({
      message: 'Comment deleted successfully',
    });
  } catch (error) {
    console.error('Delete comment error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
