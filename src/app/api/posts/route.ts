import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { readDb, writeDb, seedDbIfEmpty } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    seedDbIfEmpty(); // Ensure initial seed data exists
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q')?.toLowerCase() || '';

    const db = readDb();
    let posts = [...db.posts];

    if (query) {
      posts = posts.filter(
        post =>
          post.title.toLowerCase().includes(query) ||
          post.summary.toLowerCase().includes(query) ||
          post.content.toLowerCase().includes(query)
      );
    }

    // Sort by createdAt descending
    posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json({ posts });
  } catch (error) {
    console.error('Fetch posts error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title, summary, content } = await req.json();

    if (!title || !content) {
      return NextResponse.json({ error: 'Title and content are required' }, { status: 400 });
    }

    const db = readDb();
    const newPost = {
      id: crypto.randomUUID(),
      title,
      summary: summary || (content.length > 150 ? content.slice(0, 150) + '...' : content),
      content,
      authorId: user.id,
      authorName: user.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.posts.push(newPost);
    writeDb(db);

    return NextResponse.json({
      message: 'Post created successfully',
      post: newPost,
    }, { status: 201 });
  } catch (error) {
    console.error('Create post error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
