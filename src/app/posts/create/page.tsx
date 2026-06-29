'use strict';
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { parseMarkdown } from '@/lib/markdown';
import { Send, Eye, Edit2, AlertCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import styles from '../../blog.module.css';

export default function CreatePostPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [activeTab, setActiveTab] = useState<'write' | 'preview'>('write');
  
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Auth Protection
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    if (!title.trim() || !content.trim()) {
      setError('Title and Content are required.');
      setSubmitting(false);
      return;
    }

    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          summary: summary.trim() || undefined,
          content,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to create post. Please try again.');
        setSubmitting(false);
        return;
      }

      router.push(`/posts/${data.post.id}`);
      router.refresh();
    } catch (err) {
      console.error(err);
      setError('Something went wrong. Please check your connection.');
      setSubmitting(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div className="spinner" style={{ width: '3rem', height: '3rem' }}></div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ width: '100%' }}>
      {/* Back Button */}
      <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        <ArrowLeft size={16} />
        <span>Back to Articles</span>
      </Link>

      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800 }} className="text-gradient">Create New Article</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Draft your thoughts using Markdown formatting</p>
      </div>

      {error && (
        <div className={styles.errorAlert} style={{ marginBottom: '2rem', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: 'var(--radius-sm)', color: '#f87171', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Editor & Preview Workspace */}
      <form onSubmit={handleSubmit}>
        <div className={styles.editorContainer}>
          {/* Editor Form Pane */}
          <div className={styles.editorPane}>
            <div className="form-group">
              <label htmlFor="post-title">Article Title</label>
              <input
                type="text"
                id="post-title"
                className="form-control"
                placeholder="Enter a catchy title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="post-summary">Brief Summary (Optional)</label>
              <textarea
                id="post-summary"
                className="form-control"
                placeholder="Write a quick introduction that will display on the home screen..."
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                disabled={submitting}
                style={{ resize: 'vertical' }}
              />
            </div>

            {/* Tab Headers for writing/preview toggling on smaller screens */}
            <div className={styles.tabHeader}>
              <button
                type="button"
                className={`${styles.tabBtn} ${activeTab === 'write' ? styles.tabBtnActive : ''}`}
                onClick={() => setActiveTab('write')}
              >
                <Edit2 size={14} style={{ marginRight: '0.4rem', display: 'inline' }} />
                Write
              </button>
              <button
                type="button"
                className={`${styles.tabBtn} ${activeTab === 'preview' ? styles.tabBtnActive : ''}`}
                onClick={() => setActiveTab('preview')}
              >
                <Eye size={14} style={{ marginRight: '0.4rem', display: 'inline' }} />
                Preview
              </button>
            </div>

            {/* Input area for content */}
            {activeTab === 'write' ? (
              <div className="form-group">
                <label htmlFor="post-content">Body Content (Markdown Supported)</label>
                <textarea
                  id="post-content"
                  className="form-control"
                  placeholder="### Write some headers&#10;Write standard paragraphs here. Use **bold** or *italic* text.&#10;&#10;```javascript&#10;console.log('Or add some code blocks!');&#10;```&#10;&#10;- Create lists&#10;> Add blockquotes"
                  rows={15}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                  disabled={submitting}
                  style={{ fontFamily: 'monospace', fontSize: '0.95rem', resize: 'vertical', lineHeight: '1.5' }}
                />
              </div>
            ) : (
              /* Mobile Preview Area fallback inside editor column */
              <div className={`${styles.previewPane} glass-card`} style={{ minHeight: '350px' }}>
                <h1 className={styles.previewTitle}>{title || 'Untitled Article'}</h1>
                <div className={styles.previewBody}>
                  {content ? parseMarkdown(content) : <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Nothing to preview yet. Start typing!</p>}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
                style={{ flex: 1 }}
              >
                {submitting ? (
                  <span className="spinner"></span>
                ) : (
                  <>
                    <Send size={18} />
                    <span>Publish Post</span>
                  </>
                )}
              </button>
              <Link href="/" className="btn btn-secondary">
                Cancel
              </Link>
            </div>
          </div>

          {/* Desktop side-by-side Live Preview Pane */}
          <div className={`${styles.previewPane} glass-card`} style={{ display: activeTab === 'write' ? 'none' : 'block' }}>
            <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--primary)', fontWeight: 700 }}>
                Live Markdown Preview
              </span>
            </div>
            <h1 className={styles.previewTitle}>{title || 'Untitled Article'}</h1>
            <div className={styles.previewBody}>
              {content ? parseMarkdown(content) : <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Nothing to preview yet. Start typing!</p>}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
