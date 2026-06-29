import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const db = readDb();
    const post = db.posts.find(p => p.id === id);

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    return NextResponse.json({ post });
  } catch (error) {
    console.error('Fetch post detail error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title, summary, content } = await req.json();
    if (!title || !content) {
      return NextResponse.json({ error: 'Title and content are required' }, { status: 400 });
    }

    const db = readDb();
    const postIndex = db.posts.findIndex(p => p.id === id);

    if (postIndex === -1) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const post = db.posts[postIndex];

    // Check ownership
    if (post.authorId !== user.id) {
      return NextResponse.json({ error: 'Forbidden: You are not the author of this post' }, { status: 403 });
    }

    const updatedPost = {
      ...post,
      title,
      summary: summary || (content.length > 150 ? content.slice(0, 150) + '...' : content),
      content,
      updatedAt: new Date().toISOString(),
    };

    db.posts[postIndex] = updatedPost;
    writeDb(db);

    return NextResponse.json({
      message: 'Post updated successfully',
      post: updatedPost,
    });
  } catch (error) {
    console.error('Update post error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = readDb();
    const post = db.posts.find(p => p.id === id);

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Check ownership
    if (post.authorId !== user.id) {
      return NextResponse.json({ error: 'Forbidden: You are not the author of this post' }, { status: 403 });
    }

    // Filter out the post
    db.posts = db.posts.filter(p => p.id !== id);

    // Cascade delete comments
    db.comments = db.comments.filter(c => c.postId !== id);

    writeDb(db);

    return NextResponse.json({
      message: 'Post and associated comments deleted successfully',
    });
  } catch (error) {
    console.error('Delete post error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
