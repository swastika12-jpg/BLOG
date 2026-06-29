import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

// Database Schemas
export interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: string;
}

export interface Post {
  id: string;
  title: string;
  summary: string;
  content: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  postId: string;
  content: string;
  authorId: string;
  authorName: string;
  createdAt: string;
}

interface DatabaseSchema {
  users: User[];
  posts: Post[];
  comments: Comment[];
}

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

// Ensure DB file exists and contains initial structure
function initializeDb() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initialData: DatabaseSchema = {
      users: [],
      posts: [],
      comments: [],
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
  }
}

// Read database
export function readDb(): DatabaseSchema {
  initializeDb();
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to read database file, returning default schema.', error);
    return { users: [], posts: [], comments: [] };
  }
}

// Write database
export function writeDb(data: DatabaseSchema): void {
  initializeDb();
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to write database file.', error);
  }
}

// Password hashing helper using crypto
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, hash] = parts;
  const verifyHash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return hash === verifyHash;
}

// Seed helper (optional initial posts)
export function seedDbIfEmpty() {
  const db = readDb();
  if (db.posts.length === 0 && db.users.length === 0) {
    const adminUser: User = {
      id: crypto.randomUUID(),
      email: 'admin@blog.com',
      name: 'Admin Author',
      passwordHash: hashPassword('admin123'),
      createdAt: new Date().toISOString(),
    };

    const initialPosts: Post[] = [
      {
        id: crypto.randomUUID(),
        title: 'Welcome to the Next.js Blog Platform',
        summary: 'Explore full-stack features of our new blogging engine with nested comments and JWT authentication.',
        content: `Welcome to our custom-built full-stack blog platform! This project is designed to show how to build clean, modern, and highly interactive web applications using standard Next.js APIs.

### Key Features of this Platform:
1. **JWT Authentication**: User login and registration, persisting credentials securely in HTTP-only cookies.
2. **Interactive Comments**: Users can read and post comments. Posts and comments are refreshed instantly.
3. **Markdown Post Previews**: A dual-pane post editor that supports instant Markdown styling.
4. **Rich Theme support**: Transition effortlessly between a premium glassmorphic dark mode and a sleek light mode.

Feel free to sign up, write your own posts, and leave comments on existing discussions!`,
        authorId: adminUser.id,
        authorName: adminUser.name,
        createdAt: new Date(Date.now() - 3600000 * 24).toISOString(), // 1 day ago
        updatedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
      },
      {
        id: crypto.randomUUID(),
        title: 'Mastering Custom CSS Modules in Web Design',
        summary: 'Learn why Vanilla CSS and CSS Modules are superior to Tailwind for custom micro-interactions.',
        content: `When building highly refined, premium user experiences, Tailwind CSS can occasionally feel restrictive. Inline utility utility-hell makes complex styling structures messy to maintain.

CSS Modules offer the perfect middle ground:
- **Scoping by Default**: Class names are hashed automatically, preventing style leaks.
- **Full CSS Power**: Easy usage of standard CSS variables, keyframes, transitions, and clip-paths.
- **Performance**: Zero-runtime stylesheet generation.

In this project, we utilize CSS modules to structure beautiful glassmorphism, focus borders, and theme transformations.`,
        authorId: adminUser.id,
        authorName: adminUser.name,
        createdAt: new Date(Date.now() - 3600000 * 5).toISOString(), // 5 hours ago
        updatedAt: new Date(Date.now() - 3600000 * 5).toISOString(),
      }
    ];

    const initialComments: Comment[] = [
      {
        id: crypto.randomUUID(),
        postId: initialPosts[0].id,
        content: 'Wow, this application loads incredibly fast and the style is very sleek! Excellent work.',
        authorId: adminUser.id,
        authorName: 'Guest Reviewer',
        createdAt: new Date(Date.now() - 3600000 * 20).toISOString(),
      }
    ];

    db.users.push(adminUser);
    db.posts.push(...initialPosts);
    db.comments.push(...initialComments);
    writeDb(db);
  }
}
