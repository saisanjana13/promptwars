import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createInitialCareerOSState } from '../src/data/seedData.ts';
import type { CareerOSState, StudentProfile } from '../src/types/careeros.ts';

interface StoredUser {
  id: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  isDemo?: boolean;
  state: CareerOSState;
  updatedAt: string;
}

interface StoreFile {
  users: Record<string, StoredUser>;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.join(DATA_DIR, 'careeros-store.json');

// Secret kept in memory fallback if SESSION_SECRET is not provided via environment
const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');
function getTokenSecret(): string {
  return process.env.SESSION_SECRET || EPHEMERAL_SECRET;
}

function ensureStoreExists(): StoreFile {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const demoState = createInitialCareerOSState();
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync('careeros-demo-2027', salt, 64).toString('hex');
    const initial: StoreFile = {
      users: {
        [demoState.profile.id]: {
          id: demoState.profile.id,
          email: demoState.profile.email.toLowerCase(),
          passwordHash: hash,
          passwordSalt: salt,
          isDemo: true,
          state: demoState,
          updatedAt: new Date().toISOString(),
        },
      },
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }

  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as StoreFile;
    if (!parsed || typeof parsed.users !== 'object') {
      throw new Error('Invalid store structure');
    }
    return parsed;
  } catch {
    const fallback: StoreFile = { users: {} };
    fs.writeFileSync(STORE_PATH, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

function writeStore(store: StoreFile): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { hash: derived, salt: actualSalt };
}

function verifyPassword(password: string, hash: string, salt: string): boolean {
  const candidate = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(hash, 'hex');
  if (candidate.length !== stored.length) return false;
  return crypto.timingSafeEqual(candidate, stored);
}

export function createAuthToken(userId: string, email: string): string {
  const payload = {
    sub: userId,
    email,
    iat: Date.now(),
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getTokenSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAuthToken(token: string): { userId: string; email: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', getTokenSecret()).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      sub: string;
      email: string;
      exp: number;
    };
    if (!payload.sub || !payload.exp || Date.now() > payload.exp) {
      return null;
    }
    return { userId: payload.sub, email: payload.email };
  } catch {
    return null;
  }
}

export function registerStudentUser(input: {
  email: string;
  password: string;
  profile: Partial<StudentProfile>;
}): { token: string; state: CareerOSState } {
  const store = ensureStoreExists();
  const normalizedEmail = input.email.trim().toLowerCase();

  const existing = Object.values(store.users).find((u) => u.email === normalizedEmail);
  if (existing) {
    throw new Error('An account with this email already exists.');
  }

  const userId = `stu-${crypto.randomUUID()}`;
  const { hash, salt } = hashPassword(input.password);
  const initialState = createInitialCareerOSState({
    ...input.profile,
    id: userId,
    email: normalizedEmail,
    onboardingComplete: Boolean(input.profile.name && input.profile.college && input.profile.careerGoal),
  });

  store.users[userId] = {
    id: userId,
    email: normalizedEmail,
    passwordHash: hash,
    passwordSalt: salt,
    state: initialState,
    updatedAt: new Date().toISOString(),
  };

  writeStore(store);
  const token = createAuthToken(userId, normalizedEmail);
  return { token, state: initialState };
}

export function loginStudentUser(email: string, password: string): { token: string; state: CareerOSState } {
  const store = ensureStoreExists();
  const normalizedEmail = email.trim().toLowerCase();
  const user = Object.values(store.users).find((u) => u.email === normalizedEmail);

  if (!user || !verifyPassword(password, user.passwordHash, user.passwordSalt)) {
    throw new Error('Invalid email or password.');
  }

  const token = createAuthToken(user.id, user.email);
  return { token, state: user.state };
}

export function getDemoStudentSession(): { token: string; state: CareerOSState } {
  const store = ensureStoreExists();
  let demoUser = store.users['demo-student-01'];
  if (!demoUser) {
    const demoState = createInitialCareerOSState();
    const { hash, salt } = hashPassword('careeros-demo-2027');
    demoUser = {
      id: demoState.profile.id,
      email: demoState.profile.email.toLowerCase(),
      passwordHash: hash,
      passwordSalt: salt,
      isDemo: true,
      state: demoState,
      updatedAt: new Date().toISOString(),
    };
    store.users[demoUser.id] = demoUser;
    writeStore(store);
  }
  const token = createAuthToken(demoUser.id, demoUser.email);
  return { token, state: demoUser.state };
}

export function getUserState(userId: string): CareerOSState | null {
  const store = ensureStoreExists();
  return store.users[userId]?.state ?? null;
}

export function saveUserState(userId: string, nextState: CareerOSState): CareerOSState {
  const store = ensureStoreExists();
  const user = store.users[userId];
  if (!user) {
    throw new Error('Student workspace not found.');
  }
  // Ensure user identity cannot be spoofed across accounts
  const sanitizedState: CareerOSState = {
    ...nextState,
    profile: {
      ...nextState.profile,
      id: user.id,
      email: user.email,
    },
  };
  user.state = sanitizedState;
  user.updatedAt = new Date().toISOString();
  writeStore(store);
  return sanitizedState;
}
