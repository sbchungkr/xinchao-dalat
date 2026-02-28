import { Request, Response, NextFunction } from "express";
import { randomBytes, createHash, pbkdf2Sync } from "crypto";
import { storage } from "./storage";
import type { User, Session, UserRole, UserTier } from "@shared/schema";

// Password hashing
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, hash] = storedHash.split(":");
  if (!salt || !hash) return false;
  const verifyHash = pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  return hash === verifyHash;
}

async function generateUniqueDisplayName(baseName: string): Promise<string> {
  const existing = await storage.getUserByDisplayName(baseName);
  if (!existing) return baseName;
  let counter = 1;
  while (true) {
    const candidate = `${baseName}${counter}`;
    const found = await storage.getUserByDisplayName(candidate);
    if (!found) return candidate;
    counter++;
    if (counter > 100) return `${baseName}${Date.now()}`;
  }
}

// Types
export interface AuthenticatedRequest extends Request {
  user?: User;
  session?: Session;
}

// Helper functions
export function generateToken(): string {
  return randomBytes(32).toString("hex");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

// Get country from IP using free API
export async function getCountryFromIp(ip: string): Promise<string> {
  try {
    // Skip for localhost
    if (ip === "127.0.0.1" || ip === "::1" || ip === "localhost") {
      return "LOCAL";
    }
    
    const response = await fetch(`http://ip-api.com/json/${ip}?fields=countryCode`);
    const data = await response.json();
    return data.countryCode || "UNKNOWN";
  } catch {
    return "UNKNOWN";
  }
}

// Session cookie name
const SESSION_COOKIE = "xinchao_session";

// Create session and set cookie
export async function createSessionForUser(
  user: User,
  req: Request,
  res: Response
): Promise<Session> {
  const token = generateToken();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30); // 30 days

  const forwarded = req.headers["x-forwarded-for"];
  const ip = (typeof forwarded === "string" ? forwarded.split(",")[0].trim() : req.ip) || req.socket.remoteAddress || "";
  const country = await getCountryFromIp(ip);
  
  const session = await storage.createSession({
    userId: user.id,
    token,
    refreshToken: generateToken(),
    userAgent: req.headers["user-agent"] || null,
    ipAddress: ip,
    country,
    expiresAt,
  });

  // Update user's last login info
  await storage.updateUser(user.id, {
    lastLoginAt: new Date(),
    lastLoginIp: ip,
    lastLoginCountry: country,
  });

  // Set HTTP-only cookie
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
    path: "/",
  });

  return session;
}

// Authentication middleware
export async function authMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = req.cookies?.[SESSION_COOKIE];
    
    if (!token) {
      return next();
    }

    const session = await storage.getSessionByToken(token);
    
    if (!session) {
      res.clearCookie(SESSION_COOKIE);
      return next();
    }

    // Check if session expired
    if (new Date() > new Date(session.expiresAt)) {
      await storage.deleteSession(token);
      res.clearCookie(SESSION_COOKIE);
      return next();
    }

    // Get user
    const user = await storage.getUser(session.userId);
    if (!user || user.status !== "active") {
      await storage.deleteSession(token);
      res.clearCookie(SESSION_COOKIE);
      return next();
    }

    // Update session activity
    await storage.updateSessionActivity(token);

    req.user = user;
    req.session = session;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    next();
  }
}

// Require authentication middleware
export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  next();
}

// Require specific role middleware
export function requireRole(...roles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    
    if (!roles.includes(req.user.role as UserRole)) {
      res.status(403).json({ error: "Insufficient permissions" });
      return;
    }
    
    next();
  };
}

// Require specific tier middleware
export function requireTier(...tiers: UserTier[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    
    if (!tiers.includes(req.user.tier as UserTier)) {
      res.status(403).json({ error: "Subscription upgrade required" });
      return;
    }
    
    next();
  };
}

// Logout handler
export async function logout(req: AuthenticatedRequest, res: Response): Promise<void> {
  const token = req.cookies?.[SESSION_COOKIE];
  
  if (token) {
    await storage.deleteSession(token);
  }
  
  res.clearCookie(SESSION_COOKIE);
  res.json({ success: true });
}

// Get current user
export async function getCurrentUser(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.json({ user: null, isAuthenticated: false });
    return;
  }

  // Don't send sensitive data
  const { password, ...safeUser } = req.user;
  
  res.json({
    user: safeUser,
    isAuthenticated: true,
  });
}

// Helper function to get base URL for OAuth redirects
function getBaseUrl(): string {
  // Priority: APP_URL > REPLIT_DEV_DOMAIN > localhost
  if (process.env.APP_URL) {
    return process.env.APP_URL.replace(/\/$/, ''); // Remove trailing slash
  }
  if (process.env.REPLIT_DEV_DOMAIN) {
    return `https://${process.env.REPLIT_DEV_DOMAIN}`;
  }
  return "http://localhost:5000";
}

// Google OAuth configuration
export const GOOGLE_CONFIG = {
  clientId: process.env.GOOGLE_CLIENT_ID || "",
  clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
  redirectUri: `${getBaseUrl()}/api/auth/google/callback`,
};

// Kakao OAuth configuration (placeholder for future)
export const KAKAO_CONFIG = {
  clientId: process.env.KAKAO_CLIENT_ID || "",
  clientSecret: process.env.KAKAO_CLIENT_SECRET || "",
  redirectUri: `${getBaseUrl()}/api/auth/kakao/callback`,
};

// OAuth state management for CSRF protection
const pendingStates = new Map<string, { provider: string; createdAt: number }>();

function generateState(provider: string): string {
  const state = generateToken();
  pendingStates.set(state, { provider, createdAt: Date.now() });
  // Clean up old states (older than 10 minutes)
  const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
  for (const [key, value] of pendingStates.entries()) {
    if (value.createdAt < tenMinutesAgo) {
      pendingStates.delete(key);
    }
  }
  return state;
}

function validateState(state: string, provider: string): boolean {
  const pending = pendingStates.get(state);
  if (!pending) return false;
  if (pending.provider !== provider) return false;
  // Check if state is not expired (10 minutes)
  if (Date.now() - pending.createdAt > 10 * 60 * 1000) {
    pendingStates.delete(state);
    return false;
  }
  pendingStates.delete(state);
  return true;
}

// Google OAuth handlers
export function googleAuthUrl(): string {
  const state = generateState("google");
  const params = new URLSearchParams({
    client_id: GOOGLE_CONFIG.clientId,
    redirect_uri: GOOGLE_CONFIG.redirectUri,
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    prompt: "consent",
    state,
  });
  
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function handleGoogleCallback(
  code: string,
  state: string | undefined,
  req: Request,
  res: Response
): Promise<void> {
  try {
    // Validate state for CSRF protection
    if (!state || !validateState(state, "google")) {
      return res.redirect("/login?error=invalid_state");
    }
    
    // Exchange code for tokens
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: GOOGLE_CONFIG.clientId,
        client_secret: GOOGLE_CONFIG.clientSecret,
        redirect_uri: GOOGLE_CONFIG.redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokens = await tokenResponse.json();
    
    if (!tokens.access_token) {
      throw new Error("Failed to get access token");
    }

    // Get user info from Google
    const userInfoResponse = await fetch(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      }
    );

    const googleUser = await userInfoResponse.json();

    // Find or create user
    let user = await storage.getUserByProviderId("google", googleUser.id);
    
    if (!user) {
      // Check if email exists
      if (googleUser.email) {
        const existingUser = await storage.getUserByEmail(googleUser.email);
        if (existingUser) {
          // Link Google account to existing user
          user = await storage.updateUser(existingUser.id, {
            providerType: "google",
            providerId: googleUser.id,
            profileImage: googleUser.picture || existingUser.profileImage,
          });
        }
      }
      
      if (!user) {
        const uniqueName = await generateUniqueDisplayName(googleUser.name);
        user = await storage.createUser({
          email: googleUser.email,
          displayName: uniqueName,
          profileImage: googleUser.picture,
          providerType: "google",
          providerId: googleUser.id,
          role: "general",
          tier: "premium",
        });
      }
    }

    if (!user) {
      throw new Error("Failed to create or find user");
    }

    // Create session
    await createSessionForUser(user, req, res);

    // Redirect to home or dashboard
    res.redirect("/");
  } catch (error) {
    console.error("Google OAuth error:", error);
    res.redirect("/?error=auth_failed");
  }
}

// Kakao OAuth handlers (placeholder - functionality to be added later)
export function kakaoAuthUrl(): string {
  if (!KAKAO_CONFIG.clientId) {
    return "#"; // Not configured
  }
  
  const state = generateState("kakao");
  const params = new URLSearchParams({
    client_id: KAKAO_CONFIG.clientId,
    redirect_uri: KAKAO_CONFIG.redirectUri,
    response_type: "code",
    state,
  });
  
  return `https://kauth.kakao.com/oauth/authorize?${params.toString()}`;
}

export async function handleKakaoCallback(
  code: string,
  state: string | undefined,
  req: Request,
  res: Response
): Promise<void> {
  try {
    // Validate state for CSRF protection
    if (!state || !validateState(state, "kakao")) {
      return res.redirect("/login?error=invalid_state");
    }
    
    if (!KAKAO_CONFIG.clientId || !KAKAO_CONFIG.clientSecret) {
      throw new Error("Kakao OAuth not configured");
    }

    // Exchange code for tokens
    const tokenResponse = await fetch("https://kauth.kakao.com/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        client_id: KAKAO_CONFIG.clientId,
        client_secret: KAKAO_CONFIG.clientSecret,
        redirect_uri: KAKAO_CONFIG.redirectUri,
        code,
      }),
    });

    const tokens = await tokenResponse.json();
    
    if (!tokens.access_token) {
      throw new Error("Failed to get access token from Kakao");
    }

    // Get user info from Kakao
    const userInfoResponse = await fetch("https://kapi.kakao.com/v2/user/me", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });

    const kakaoUser = await userInfoResponse.json();
    const kakaoId = String(kakaoUser.id);
    const email = kakaoUser.kakao_account?.email;
    const nickname = kakaoUser.properties?.nickname || kakaoUser.kakao_account?.profile?.nickname;
    const profileImage = kakaoUser.properties?.profile_image || kakaoUser.kakao_account?.profile?.profile_image_url;

    // Find or create user
    let user = await storage.getUserByProviderId("kakao", kakaoId);
    
    if (!user) {
      if (email) {
        const existingUser = await storage.getUserByEmail(email);
        if (existingUser) {
          user = await storage.updateUser(existingUser.id, {
            providerType: "kakao",
            providerId: kakaoId,
            profileImage: profileImage || existingUser.profileImage,
          });
        }
      }
      
      if (!user) {
        const uniqueName = await generateUniqueDisplayName(nickname);
        user = await storage.createUser({
          email: email || null,
          displayName: uniqueName,
          profileImage,
          providerType: "kakao",
          providerId: kakaoId,
          role: "general",
          tier: "premium",
        });
      }
    }

    if (!user) {
      throw new Error("Failed to create or find user");
    }

    await createSessionForUser(user, req, res);
    res.redirect("/");
  } catch (error) {
    console.error("Kakao OAuth error:", error);
    res.redirect("/?error=auth_failed");
  }
}
