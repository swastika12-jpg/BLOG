'use strict';
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { Feather, Sun, Moon, LogOut, PlusCircle, LogIn } from 'lucide-react';
import styles from './Navbar.module.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/');
    router.refresh();
  };

  return (
    <header className={styles.header}>
      <div className={`${styles.navContainer} container`}>
        <Link href="/" className={styles.logo}>
          <Feather className={styles.logoIcon} size={28} />
          <span className="text-gradient">Inkspire</span>
        </Link>

        <nav className={styles.navLinks}>
          <Link 
            href="/" 
            className={`${styles.navLink} ${pathname === '/' ? styles.navLinkActive : ''}`}
          >
            Home
          </Link>
        </nav>

        <div className={styles.actions}>
          <button 
            onClick={toggleTheme} 
            className={styles.themeToggle} 
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? (
              <Sun className={styles.themeIcon} size={18} />
            ) : (
              <Moon className={styles.themeIcon} size={18} />
            )}
          </button>

          {user ? (
            <div className={styles.userMenu}>
              <div className={styles.userInfo}>
                Hi, <span className={styles.userName}>{user.name}</span>
              </div>
              
              <Link href="/posts/create" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                <PlusCircle size={16} />
                <span>Write</span>
              </Link>
              
              <button 
                onClick={handleLogout} 
                className="btn btn-secondary" 
                style={{ padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                title="Log Out"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className={styles.userMenu}>
              <Link 
                href="/login" 
                className={`${styles.navLink} ${pathname === '/login' ? styles.navLinkActive : ''}`}
                style={{ fontSize: '0.9rem', marginRight: '0.5rem' }}
              >
                Login
              </Link>
              <Link href="/register" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                <LogIn size={16} />
                <span>Sign Up</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
