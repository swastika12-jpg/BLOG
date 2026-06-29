'use strict';
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, Calendar, User, ArrowRight, BookOpen } from 'lucide-react';
import styles from './blog.module.css';

interface Post {
  id: string;
  title: string;
  summary: string;
  authorName: string;
  createdAt: string;
}

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/posts');
      if (response.ok) {
        const data = await response.json();
        setPosts(data.posts);
      }
    } catch (error) {
      console.error('Failed to load posts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // Filter posts based on search query
  const filteredPosts = posts.filter(
    (post) =>
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.summary.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="animate-fade-in" style={{ width: '100%' }}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <h1 className={`${styles.heroTitle} text-gradient`}>Share Your Ideas with the World</h1>
        <p className={styles.heroSubtitle}>
          Inkspire is a modern, light-weight, full-stack blogging platform. Read articles, write posts, and share comments.
        </p>

        {/* Search Wrapper */}
        <div className={styles.searchWrapper}>
          <Search className={styles.searchIcon} size={18} />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search blog posts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </section>

      {/* Blog Posts Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Latest Articles</h2>
        <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Showing {filteredPosts.length} {filteredPosts.length === 1 ? 'article' : 'articles'}
        </span>
      </div>

      {/* Grid of posts */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}>
          <div className="spinner" style={{ width: '3rem', height: '3rem' }}></div>
        </div>
      ) : filteredPosts.length > 0 ? (
        <div className={styles.postsGrid}>
          {filteredPosts.map((post) => (
            <article key={post.id} className={`${styles.postCard} glass-card`}>
              <h3 className={styles.cardTitle}>
                <Link href={`/posts/${post.id}`}>{post.title}</Link>
              </h3>
              <p className={styles.cardSummary}>{post.summary}</p>
              <div className={styles.cardMeta}>
                <div className={styles.authorBadge}>
                  <User size={14} />
                  <span>{post.authorName}</span>
                </div>
                <div className={styles.authorBadge}>
                  <Calendar size={14} />
                  <span>{formatDate(post.createdAt)}</span>
                </div>
              </div>
              <Link 
                href={`/posts/${post.id}`} 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.25rem', 
                  fontSize: '0.85rem', 
                  fontWeight: 600, 
                  color: 'var(--primary)', 
                  marginTop: '1.25rem' 
                }}
              >
                <span>Read Article</span>
                <ArrowRight size={14} />
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <div className={styles.noData}>
          <BookOpen size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
          <h3>No articles found</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
            {searchQuery ? 'Try adjusting your search filters' : 'Create an account and write the first post!'}
          </p>
        </div>
      )}
    </div>
  );
}
