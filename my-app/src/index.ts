import { Hono } from "hono";
import { cors } from "hono/cors";
import { SignJWT, jwtVerify } from "jose";

type Bindings = {
  JWT_SECRET: string;
  DB: D1Database;
};

type User = {
  id: number;
  email: string;
  password_hash: string;
  name: string;
  created_at: string;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use("*", cors());

// ─── 유틸: JWT 시크릿 ────────────────────────────────────────────────────────
function getSecret(env: Bindings) {
  return new TextEncoder().encode(env.JWT_SECRET ?? "dev-secret-change-me");
}

// ─── 유틸: 비밀번호 해싱 (Web Crypto API PBKDF2) ─────────────────────────────
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const hashBuffer = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 100_000, hash: "SHA-256" },
    keyMaterial,
    256
  );
  const saltB64 = btoa(String.fromCharCode(...salt));
  const hashB64 = btoa(String.fromCharCode(...new Uint8Array(hashBuffer)));
  return `${saltB64}:${hashB64}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [saltB64, hashB64] = stored.split(":");
  if (!saltB64 || !hashB64) return false;
  const salt = Uint8Array.from(atob(saltB64), (c) => c.charCodeAt(0));
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const hashBuffer = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 100_000, hash: "SHA-256" },
    keyMaterial,
    256
  );
  const hashB64New = btoa(String.fromCharCode(...new Uint8Array(hashBuffer)));
  return hashB64 === hashB64New;
}

// ─── POST /api/auth/login ────────────────────────────────────────────────────
app.post("/api/auth/login", async (c) => {
  const { email, password } = await c.req.json<{
    email: string;
    password: string;
  }>();

  if (!email || !password) {
    return c.json({ error: "이메일과 비밀번호를 입력해주세요." }, 400);
  }

  const user = await c.env.DB
    .prepare("SELECT * FROM users WHERE email = ?")
    .bind(email)
    .first<User>();

  if (!user) {
    return c.json({ error: "이메일 또는 비밀번호가 올바르지 않습니다." }, 401);
  }

  const valid = await verifyPassword(password, user.password_hash);
  if (!valid) {
    return c.json({ error: "이메일 또는 비밀번호가 올바르지 않습니다." }, 401);
  }

  const token = await new SignJWT({
    sub: String(user.id),
    email: user.email,
    name: user.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(getSecret(c.env));

  return c.json({
    token,
    user: { id: user.id, email: user.email, name: user.name },
  });
});

// ─── GET /api/auth/me ────────────────────────────────────────────────────────
app.get("/api/auth/me", async (c) => {
  const auth = c.req.header("Authorization");
  if (!auth?.startsWith("Bearer ")) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  try {
    const { payload } = await jwtVerify(auth.slice(7), getSecret(c.env));
    return c.json({
      user: { id: payload.sub, email: payload.email, name: payload.name },
    });
  } catch {
    return c.json({ error: "Invalid or expired token" }, 401);
  }
});

// ─── POST /api/auth/logout ───────────────────────────────────────────────────
app.post("/api/auth/logout", (c) => {
  return c.json({ message: "logged out" });
});

export default app;
