'use strict';
import React from 'react';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`${styles.footerContent} container`}>
        <div>
          &copy; {new Date().getFullYear()} <span className={styles.brand}>Inkspire</span>. All rights reserved.
        </div>
        <div>
          Designed with ❤️ for Full-Stack Learning
        </div>
      </div>
    </footer>
  );
}
