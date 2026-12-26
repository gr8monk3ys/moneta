import { readPublicEnv } from './env';

const isDev = typeof __DEV__ !== 'undefined' && __DEV__;
const baseUrl = readPublicEnv('EXPO_PUBLIC_API_BASE_URL')?.trim() || (isDev ? 'http://localhost:3000' : '');

export const MISSING_API_BASE_URL_MESSAGE = 'EXPO_PUBLIC_API_BASE_URL is required for non-dev builds.';

/**
 * Deliberately not thrown at module scope. This module is imported by App.tsx,
 * so a throw here happens before React ever mounts — the error boundary cannot
 * catch it and the user is left staring at a blank screen. Callers surface the
 * problem instead: App renders the configuration screen, and any request that
 * slips through fails with this message rather than a bare fetch to "/api/...".
 */
export function getApiConfigError(): string | null {
  return baseUrl ? null : MISSING_API_BASE_URL_MESSAGE;
}

function requireBaseUrl(): string {
  if (!baseUrl) {
    throw new Error(MISSING_API_BASE_URL_MESSAGE);
  }

  return baseUrl;
}

interface AuthPayload {
  email: string;
  password: string;
  sessionId?: string;
}

export type SubscriptionPlan = 'free' | 'pro';
export type EntitlementSource = 'none' | 'ios' | 'android' | 'web' | 'admin';

export interface Entitlement {
  plan: SubscriptionPlan;
  isActive: boolean;
  source: EntitlementSource;
  productId?: string;
  currentPeriodEndsAt?: string;
  updatedAt: string;
}

export interface FeatureAccess {
  advancedTracks: boolean;
  certificates: boolean;
  streakRepair: boolean;
  unlimitedReviews: boolean;
  maxDueReviews: number | null;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  userId?: string;
  sessionId: string;
}

export interface AuthContext {
  accessToken: string;
  refreshToken: string;
  onTokensUpdated: (tokens: { accessToken: string; refreshToken: string; sessionId: string }) => void;
  // Invoked when the session can no longer be refreshed (refresh token revoked or
  // expired). Consumers should clear local auth state and return to the login flow
  // instead of leaving the app stuck retrying with dead credentials.
  onAuthInvalidated?: () => void;
}

export interface ProgressResponse {
  userId: string;
  currentLevel: string;
  streakDays: number;
  masteredSkills: number;
  totalSkills: number;
  plan: SubscriptionPlan;
  premiumActive: boolean;
  completedLessons?: number;
  totalLessons?: number;
  streakRepairAvailable?: boolean;
}

export interface StreakRepairResponse {
  userId: string;
  streakDays: number;
  lastActiveDate?: string;
}

export interface TodayReviewItem {
  itemId: string;
  skillId: string;
  dueDate: string;
  contentItemId?: string;
  prompt?: string;
  format?: 'mcq' | 'numeric' | 'scenario';
  choices?: string[];
  explanation?: string;
  locked?: boolean;
}

export interface TodayResponse {
  userId: string;
  dueReviews: TodayReviewItem[];
  practiceReviews?: TodayReviewItem[];
  nextLesson?: { lessonId: string; title: string; estimatedMinutes: number };
  entitlement: Entitlement;
  features: FeatureAccess;
  subscriptionsAvailable?: boolean;
}

export interface PathLesson {
  lessonId: string;
  title: string;
  summary: string;
  level: string;
  track: 'core' | 'advanced';
  premium: boolean;
  estimatedMinutes: number;
  locked: boolean;
  completed: boolean;
}

export interface LessonDetailsResponse {
  userId: string;
  lesson: {
    lessonId: string;
    title: string;
    summary: string;
    level: string;
    track: 'core' | 'advanced';
    premium: boolean;
    estimatedMinutes: number;
    items: Array<{
      itemId: string;
      skillId: string;
      prompt: string;
      format?: 'mcq' | 'numeric' | 'scenario';
      choices?: string[];
      explanation?: string;
    }>;
  };
}

export interface PathResponse {
  userId: string;
  entitlement: Entitlement;
  features: FeatureAccess;
  lessons: PathLesson[];
}

export interface PlacementQuestion {
  itemId: string;
  prompt: string;
  choices: string[];
}

export type PlacementSubmission =
  | { answers: Array<{ itemId: string; answer: string }> }
  | { correctAnswers: number; totalQuestions: number };

export interface PlacementResponse {
  userId: string;
  level: string;
  correctAnswers: number;
  totalQuestions: number;
}

export type SessionItemResult =
  | { skillId: string; isCorrect: boolean }
  | { skillId: string; itemId: string; answer: string };

interface SessionResponse {
  userId: string;
  streakDays: number;
  scheduledReviews: Array<{ itemId: string; skillId: string; dueDate: string }>;
  gradedItems?: Array<{ skillId: string; itemId?: string; answer?: string; isCorrect: boolean }>;
  lessonProgress?: {
    lessonId: string;
    completed: boolean;
    score: number;
    correctCount: number;
    totalItems: number;
    coverage: number;
  };
}

interface HealthResponse {
  status: string;
}

export interface EntitlementResponse {
  userId: string;
  entitlement: Entitlement;
  features: FeatureAccess;
}

export interface AccountExportResponse {
  userId: string;
  email: string;
  generatedAt: string;
  profile: {
    userId: string;
    currentLevel: string;
    streakDays: number;
    lastActiveDate?: string;
    skills: Record<string, { skillId: string; mastery: number; lastReviewedAt?: string; nextReviewAt?: string }>;
    entitlement: Entitlement;
  };
  sessions: {
    total: number;
    active: number;
    refreshTokens: Array<{
      tokenId: string;
      sessionId: string;
      createdAt: string;
      expiresAt: string;
      revokedAt?: string;
      isActive: boolean;
    }>;
  };
  billing: {
    webhookEventsProcessed: number;
    events: Array<{
      eventId: string;
      userId: string;
      platform: 'ios' | 'android' | 'web';
      productId: string;
      payloadHash: string;
      processedAt: string;
    }>;
  };
}

interface SyncEntitlementPayload {
  platform: 'ios' | 'android' | 'web';
  productId: string;
  purchaseToken: string;
}

// A single in-flight refresh shared across all callers. Keying by token string is
// unsafe: after rotation, different screens hold different snapshots of the refresh
// token, and the backend now revokes the whole session family if a rotated token is
// replayed. Collapsing every concurrent refresh into one promise guarantees we only
// ever spend a refresh token once per burst.
let refreshInflight: Promise<AuthResponse> | null = null;

interface RequestError extends Error {
  status?: number;
}

async function parseError(response: Response): Promise<never> {
  const body = await response.json().catch(() => ({ error: 'Request failed' }));
  const error: RequestError = new Error(body.error ?? 'Request failed');
  error.status = response.status;
  throw error;
}

function normalizeRequestError(error: unknown): Error {
  if (error instanceof Error && /Failed to fetch|Network request failed|Load failed/i.test(error.message)) {
    return new Error("Couldn't reach Moneta. Check your connection and app configuration.");
  }

  return error instanceof Error ? error : new Error('Request failed');
}

async function postJson<T>(path: string, payload: unknown, token?: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${requireBaseUrl()}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify(payload)
    });
  } catch (error) {
    throw normalizeRequestError(error);
  }

  if (!response.ok) {
    return parseError(response);
  }

  return response.json() as Promise<T>;
}

async function deleteJson<T>(path: string, payload: unknown, token?: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${requireBaseUrl()}${path}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify(payload)
    });
  } catch (error) {
    throw normalizeRequestError(error);
  }

  if (!response.ok) {
    return parseError(response);
  }

  return response.json() as Promise<T>;
}

async function getJson<T>(path: string, token?: string, extraHeaders?: Record<string, string>): Promise<T> {
  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extraHeaders
  };
  let response: Response;
  try {
    response = await fetch(`${requireBaseUrl()}${path}`, {
      headers: Object.keys(headers).length > 0 ? headers : undefined
    });
  } catch (error) {
    throw normalizeRequestError(error);
  }

  if (!response.ok) {
    return parseError(response);
  }

  return response.json() as Promise<T>;
}

function isAuthError(error: unknown): boolean {
  if ((error as RequestError | undefined)?.status === 401) {
    return true;
  }

  const message = error instanceof Error ? error.message : '';
  return message === 'Invalid token' || message === 'Missing bearer token';
}

async function getRefreshedTokens(refreshToken: string): Promise<AuthResponse> {
  if (refreshInflight) {
    return refreshInflight;
  }

  refreshInflight = refresh(refreshToken).finally(() => {
    refreshInflight = null;
  });

  return refreshInflight;
}

async function withAuthRetry<T>(auth: AuthContext, request: (token: string) => Promise<T>): Promise<T> {
  try {
    return await request(auth.accessToken);
  } catch (error) {
    if (!isAuthError(error)) {
      throw error;
    }

    let rotated: AuthResponse;
    try {
      rotated = await getRefreshedTokens(auth.refreshToken);
    } catch (refreshError) {
      // The session can no longer be refreshed. Surface a logout rather than leaving
      // the caller stuck retrying against a revoked/expired session. A lost connection
      // or a busy server says nothing about the session, so it must not sign anyone out.
      if (isAuthError(refreshError)) {
        auth.onAuthInvalidated?.();
      }
      throw refreshError;
    }

    auth.onTokensUpdated({
      accessToken: rotated.accessToken,
      refreshToken: rotated.refreshToken,
      sessionId: rotated.sessionId
    });

    try {
      return await request(rotated.accessToken);
    } catch (retryError) {
      // A freshly issued access token that still fails auth means the session is dead.
      if (isAuthError(retryError)) {
        auth.onAuthInvalidated?.();
      }
      throw retryError;
    }
  }
}

export async function probeBackend(): Promise<{ health: string; ready: string }> {
  const [health, ready] = await Promise.all([
    getJson<HealthResponse>('/health'),
    getJson<HealthResponse>('/ready')
  ]);

  return { health: health.status, ready: ready.status };
}

export async function register(payload: { email: string; password: string }): Promise<{ userId: string; email: string }> {
  return postJson<{ userId: string; email: string }>('/api/auth/register', payload);
}

export async function login(payload: AuthPayload): Promise<AuthResponse> {
  return postJson<AuthResponse>('/api/auth/login', payload);
}

export async function requestPasswordReset(payload: { email: string }): Promise<{ success: boolean }> {
  return postJson<{ success: boolean }>('/api/auth/password/reset/request', payload);
}

export async function confirmPasswordReset(payload: { email: string; code: string; newPassword: string }): Promise<{ success: boolean }> {
  return postJson<{ success: boolean }>('/api/auth/password/reset/confirm', payload);
}

export async function refresh(refreshToken: string): Promise<AuthResponse> {
  return postJson<AuthResponse>('/api/auth/refresh', { refreshToken });
}

/**
 * Rotate the session through the shared, de-duplicated refresh path so a manual
 * refresh cannot race an in-flight automatic one and spend a token twice. A rejected
 * refresh token means the session is invalidated.
 */
export async function refreshSession(auth: AuthContext): Promise<void> {
  let rotated: AuthResponse;
  try {
    rotated = await getRefreshedTokens(auth.refreshToken);
  } catch (error) {
    if (isAuthError(error)) {
      auth.onAuthInvalidated?.();
    }
    throw error;
  }

  auth.onTokensUpdated({
    accessToken: rotated.accessToken,
    refreshToken: rotated.refreshToken,
    sessionId: rotated.sessionId
  });
}

export async function logout(refreshToken: string): Promise<void> {
  await postJson('/api/auth/logout', { refreshToken });
}

export async function logoutAll(auth: AuthContext): Promise<void> {
  await withAuthRetry(auth, (token) => postJson('/api/auth/logout-all', {}, token));
}

export async function exportAccountData(auth: AuthContext): Promise<AccountExportResponse> {
  return withAuthRetry(auth, (token) => getJson<AccountExportResponse>('/api/auth/account/export', token));
}

export async function deleteAccount(auth: AuthContext): Promise<{ userId: string; deleted: boolean; deletedAt: string }> {
  return withAuthRetry(auth, (token) => deleteJson<{ userId: string; deleted: boolean; deletedAt: string }>(
    '/api/auth/account',
    { confirmation: 'DELETE_ACCOUNT' },
    token
  ));
}

export async function fetchProgress(userId: string, auth: AuthContext, timeZone?: string): Promise<ProgressResponse> {
  // The time zone sets the day boundary the server uses for streakRepairAvailable.
  const extraHeaders = timeZone ? { 'x-user-timezone': timeZone } : undefined;
  return withAuthRetry(auth, (token) => getJson<ProgressResponse>(`/api/progress/${userId}`, token, extraHeaders));
}

export async function repairStreak(userId: string, auth: AuthContext, timeZone?: string): Promise<StreakRepairResponse> {
  return withAuthRetry(auth, (token) => postJson<StreakRepairResponse>(
    `/api/progress/${userId}/streak/repair`,
    { timeZone },
    token
  ));
}

export async function fetchToday(userId: string, auth: AuthContext): Promise<TodayResponse> {
  return withAuthRetry(auth, (token) => getJson<TodayResponse>(`/api/learn/today/${userId}`, token));
}

export async function fetchLearningPath(userId: string, auth: AuthContext): Promise<PathResponse> {
  return withAuthRetry(auth, (token) => getJson<PathResponse>(`/api/learn/path/${userId}`, token));
}

export async function fetchLessonDetails(lessonId: string, auth: AuthContext): Promise<LessonDetailsResponse> {
  return withAuthRetry(auth, (token) => getJson<LessonDetailsResponse>(`/api/learn/lessons/${lessonId}`, token));
}

export async function fetchEntitlement(userId: string, auth: AuthContext): Promise<EntitlementResponse> {
  return withAuthRetry(auth, (token) => getJson<EntitlementResponse>(`/api/billing/entitlements/${userId}`, token));
}

export async function syncEntitlement(auth: AuthContext, payload: SyncEntitlementPayload): Promise<EntitlementResponse> {
  return withAuthRetry(auth, (token) => postJson<EntitlementResponse>('/api/billing/entitlements/sync', payload, token));
}

export async function fetchPlacementQuestions(auth: AuthContext): Promise<{ questions: PlacementQuestion[] }> {
  return withAuthRetry(auth, (token) => getJson<{ questions: PlacementQuestion[] }>('/api/onboarding/placement', token));
}

export async function submitPlacement(auth: AuthContext, submission: PlacementSubmission): Promise<PlacementResponse> {
  return withAuthRetry(auth, (token) => postJson<PlacementResponse>('/api/onboarding/placement', submission, token));
}

export async function completeSession(
  auth: AuthContext,
  itemResults: SessionItemResult[],
  options: { lessonId?: string; timeZone?: string } = {}
): Promise<SessionResponse> {
  return withAuthRetry(auth, (token) => postJson<SessionResponse>(
    '/api/sessions/complete',
    {
      itemResults,
      lessonId: options.lessonId,
      timeZone: options.timeZone
    },
    token
  ));
}
