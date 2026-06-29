'use strict';
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { parseMarkdown } from '@/lib/markdown';
import { Calendar, User, Trash2, Edit, MessageSquare, Send, ArrowLeft, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import styles from '../../blog.module.css';

type PostDetailsContext = {
  params: Promise<{ id: string }>;
};

interface Post {
  id: string;
  title: string;
  summary: string;
  content: string;
  authorId: string;
  authorName: string;
  createdAt: string;
}

interface Comment {
  id: string;
  postId: string;
  content: string;
  authorId: string;
  authorName: string;
  createdAt: string;
}

export default function PostDetailsPage({ params }: PostDetailsContext) {
  const { user } = useAuth();
  const router = useRouter();

  const [postId, setPostId] = useState<string | null>(null);
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  
  const [commentContent, setCommentContent] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [deletingPost, setDeletingPost] = useState(false);
  const [error, setError] = useState('');

  // Resolve params Promise
  useEffect(() => {
    params.then((p) => setPostId(p.id));
  }, [params]);

  const fetchData = async () => {
    if (!postId) return;
    try {
      // Fetch post details
      const postResponse = await fetch(`/api/posts/${postId}`);
      if (!postResponse.ok) {
        setPost(null);
        setLoading(false);
        return;
      }
      const postData = await postResponse.json();
      setPost(postData.post);

      // Fetch comments
      const commentsResponse = await fetch(`/api/comments?postId=${postId}`);
      if (commentsResponse.ok) {
        const commentsData = await commentsResponse.json();
        setComments(commentsData.comments);
      }
    } catch (err) {
      console.error('Error fetching post details/comments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [postId]);

  const handleDeletePost = async () => {
    if (!post || !confirm('Are you sure you want to delete this article? This action cannot be undone.')) return;
    
    setDeletingPost(true);
    try {
      const response = await fetch(`/api/posts/${post.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        router.push('/');
        router.refresh();
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to delete post.');
        setDeletingPost(false);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to reach server.');
      setDeletingPost(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentContent.trim() || !post) return;

    setSubmittingComment(true);
    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId: post.id,
          content: commentContent.trim(),
        }),
      });

      if (response.ok) {
        const data = await response.json();
        // Append comment locally for instant update
        setComments((prev) => [...prev, data.comment]);
        setCommentContent('');
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to add comment.');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to connect to comment server.');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm('Are you sure you want to delete this comment?')) return;

    try {
      const response = await fetch(`/api/comments/${commentId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        // Remove locally
        setComments((prev) => prev.filter((c) => c.id !== commentId));
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to delete comment.');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to delete comment due to connection error.');
    }
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading || !postId) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div className="spinner" style={{ width: '3rem', height: '3rem' }}></div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className={styles.noData} style={{ marginTop: '3rem' }}>
        <AlertCircle size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
        <h3>Article Not Found</h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
          The article you are trying to view does not exist or has been deleted.
        </p>
        <Link href="/" className="btn btn-secondary" style={{ marginTop: '1.5rem' }}>
          Go back to Home
        </Link>
      </div>
    );
  }

  const isPostAuthor = user?.id === post.authorId;

  return (
    <div className="animate-fade-in" style={{ width: '100%', maxWidth: '800px', margin: '0 auto' }}>
      {/* Back Link */}
      <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '2rem' }}>
        <ArrowLeft size={16} />
        <span>Back to Articles</span>
      </Link>

      {error && (
        <div className={styles.errorAlert} style={{ marginBottom: '1.5rem' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Post Header */}
      <header className={styles.postHeader}>
        <h1 className={styles.postTitle}>{post.title}</h1>
        
        <div className={styles.postHeaderMeta}>
          <div className={styles.postAuthorGroup}>
            <div className={styles.metaItem}>
              <User size={16} style={{ color: 'var(--primary)' }} />
              <span style={{ fontWeight: 600 }}>{post.authorName}</span>
            </div>
            <div className={styles.metaItem}>
              <Calendar size={16} />
              <span>{formatDate(post.createdAt)}</span>
            </div>
          </div>

          {/* Author Controls */}
          {isPostAuthor && (
            <div className={styles.actionButtons}>
              <Link href={`/posts/${post.id}/edit`} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                <Edit size={14} />
                <span>Edit</span>
              </Link>
              <button 
                onClick={handleDeletePost} 
                className="btn btn-danger" 
                style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                disabled={deletingPost}
              >
                {deletingPost ? <span className="spinner"></span> : (
                  <>
                    <Trash2 size={14} />
                    <span>Delete</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Post Body (Markdown) */}
      <article className={styles.postBody}>
        {parseMarkdown(post.content)}
      </article>

      {/* Comments Section */}
      <section className={styles.commentsSection}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
          <MessageSquare size={22} style={{ color: 'var(--primary)' }} />
          <h2 className={styles.commentsTitle}>Discussions ({comments.length})</h2>
        </div>

        {/* Comment Form */}
        {user ? (
          <form onSubmit={handleAddComment} className={styles.commentForm}>
            <div className="form-group">
              <label htmlFor="new-comment" style={{ fontWeight: 600 }}>Share your comment</label>
              <textarea
                id="new-comment"
                className="form-control"
                placeholder="What are your thoughts on this article? Be respectful..."
                rows={3}
                value={commentContent}
                onChange={(e) => setCommentContent(e.target.value)}
                required
                disabled={submittingComment}
                style={{ resize: 'vertical' }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submittingComment || !commentContent.trim()}
                style={{ padding: '0.6rem 1.25rem' }}
              >
                {submittingComment ? (
                  <span className="spinner"></span>
                ) : (
                  <>
                    <Send size={16} />
                    <span>Post Comment</span>
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          <div style={{ background: 'var(--bg-secondary)', border: '1px dashed var(--border-color)', padding: '1.5rem', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Please <Link href="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>sign in</Link> or <Link href="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>create an account</Link> to join the discussion.
            </p>
          </div>
        )}

        {/* Comments List */}
        {comments.length > 0 ? (
          <div className={styles.commentsList}>
            {comments.map((comment) => {
              const isCommentAuthor = user?.id === comment.authorId;
              const isCommentDeletable = isCommentAuthor || isPostAuthor;

              return (
                <div key={comment.id} className={`${styles.commentCard} animate-fade-in`}>
                  <div className={styles.commentMeta}>
                    <span className={styles.commentAuthor}>{comment.authorName}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span>{formatDate(comment.createdAt)}</span>
                      {isCommentDeletable && (
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          style={{ color: 'var(--error)', background: 'none', border: 'none', padding: '0.2rem', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                          title="Delete Comment"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className={styles.commentContent}>{comment.content}</p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className={styles.noData} style={{ padding: '2rem' }}>
            <p style={{ fontStyle: 'italic', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              No comments posted yet. Be the first to share your thoughts!
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
