import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  generateCareerDiscoveryAI,
  generateIdentityCopyAI,
  generateInterviewPrepAI,
  generateProjectIdeasAI,
  generateRoadmapAI,
  parseAiError,
  runCareerAgentAI,
} from './server/gemini.ts';
import {
  getDemoStudentSession,
  getUserState,
  loginStudentUser,
  registerStudentUser,
  saveUserState,
  verifyAuthToken,
} from './server/store.ts';
import type { CareerOSState, DiscoveryAssessment, JobListing, StudentProfile } from './src/types/careeros.ts';

dotenv.config();

interface AuthRequest extends Request {
  userId?: string;
  userEmail?: string;
}

function requireAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const decoded = verifyAuthToken(token);
  if (!decoded) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.userId = decoded.userId;
  req.userEmail = decoded.email;
  next();
}

async function startServer(): Promise<void> {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '2mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(
        process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
      ),
    });
  });

  // Auth routes
  app.post('/api/auth/register', (req, res) => {
    try {
      const { email, password, profile } = req.body as {
        email?: string;
        password?: string;
        profile?: Partial<StudentProfile>;
      };

      if (!email || typeof email !== 'string' || !email.includes('@')) {
        res.status(400).json({ error: 'Please provide a valid email address.' });
        return;
      }
      if (!password || typeof password !== 'string' || password.length < 6) {
        res.status(400).json({ error: 'Password must be at least 6 characters.' });
        return;
      }

      const result = registerStudentUser({ email, password, profile: profile || {} });
      res.status(201).json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to register account.';
      res.status(400).json({ error: message });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    try {
      const { email, password } = req.body as { email?: string; password?: string };
      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }
      const result = loginStudentUser(email, password);
      res.json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Invalid credentials.';
      res.status(401).json({ error: message });
    }
  });

  app.post('/api/auth/demo', (_req, res) => {
    try {
      const session = getDemoStudentSession();
      res.json(session);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to initialize demo workspace.';
      res.status(500).json({ error: message });
    }
  });

  // Workspace persistence routes
  app.get('/api/workspace', requireAuth, (req: AuthRequest, res) => {
    const state = getUserState(req.userId!);
    if (!state) {
      res.status(404).json({ error: 'Workspace not found.' });
      return;
    }
    res.json({ state });
  });

  app.put('/api/workspace', requireAuth, (req: AuthRequest, res) => {
    try {
      const { state } = req.body as { state?: CareerOSState };
      if (!state || !state.profile) {
        res.status(400).json({ error: 'Invalid workspace payload.' });
        return;
      }
      const saved = saveUserState(req.userId!, state);
      res.json({ state: saved });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to save workspace.';
      res.status(500).json({ error: message });
    }
  });

  // AI endpoints (strictly server-side @google/genai)
  app.post('/api/ai/discover', requireAuth, async (req: AuthRequest, res) => {
    try {
      const state = getUserState(req.userId!);
      if (!state) {
        res.status(404).json({ error: 'Workspace not found.' });
        return;
      }
      const assessment = (req.body as { assessment?: DiscoveryAssessment }).assessment || state.assessment;
      const matches = await generateCareerDiscoveryAI(state, assessment);
      res.json({ matches });
    } catch (error) {
      const parsed = parseAiError(error);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  app.post('/api/ai/roadmap', requireAuth, async (req: AuthRequest, res) => {
    try {
      const bodyState = (req.body as { state?: CareerOSState }).state;
      const state = bodyState || getUserState(req.userId!);
      if (!state) {
        res.status(404).json({ error: 'Workspace not found.' });
        return;
      }
      const tasks = await generateRoadmapAI(state);
      res.json({ tasks });
    } catch (error) {
      const parsed = parseAiError(error);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  app.post('/api/ai/projects', requireAuth, async (req: AuthRequest, res) => {
    try {
      const bodyState = (req.body as { state?: CareerOSState }).state;
      const state = bodyState || getUserState(req.userId!);
      if (!state) {
        res.status(404).json({ error: 'Workspace not found.' });
        return;
      }
      const ideas = await generateProjectIdeasAI(state);
      res.json({ ideas });
    } catch (error) {
      const parsed = parseAiError(error);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  app.post('/api/ai/identity', requireAuth, async (req: AuthRequest, res) => {
    try {
      const bodyState = (req.body as { state?: CareerOSState }).state;
      const state = bodyState || getUserState(req.userId!);
      if (!state) {
        res.status(404).json({ error: 'Workspace not found.' });
        return;
      }
      const copy = await generateIdentityCopyAI(state);
      res.json(copy);
    } catch (error) {
      const parsed = parseAiError(error);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  app.post('/api/ai/interview-prep', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { job, state: bodyState } = req.body as {
        job?: Pick<JobListing, 'title' | 'company' | 'requiredSkills' | 'description'>;
        state?: CareerOSState;
      };
      const state = bodyState || getUserState(req.userId!);
      if (!state || !job) {
        res.status(400).json({ error: 'Missing workspace or target role details.' });
        return;
      }
      const prep = await generateInterviewPrepAI(state, job);
      res.json(prep);
    } catch (error) {
      const parsed = parseAiError(error);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  app.post('/api/ai/agent', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { message, state: bodyState } = req.body as {
        message?: string;
        state?: CareerOSState;
      };
      if (!message || !message.trim()) {
        res.status(400).json({ error: 'Please enter a message for the AI Career Agent.' });
        return;
      }
      const state = bodyState || getUserState(req.userId!);
      if (!state) {
        res.status(404).json({ error: 'Workspace not found.' });
        return;
      }
      const result = await runCareerAgentAI(state, message.trim());
      res.json(result);
    } catch (error) {
      const parsed = parseAiError(error);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  // Vite middleware in dev, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerOS server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CareerOS server:', err);
  process.exit(1);
});
