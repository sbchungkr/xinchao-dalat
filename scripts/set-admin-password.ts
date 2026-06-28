import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

function loadEnvFile() {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const envPath = path.resolve(__dirname, "..", ".env");
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex === -1) continue;

    const key = trimmed.slice(0, separatorIndex).trim();
    let value = trimmed.slice(separatorIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function getArg(name: string) {
  const prefix = `--${name}=`;
  return process.argv.find((arg) => arg.startsWith(prefix))?.slice(prefix.length);
}

loadEnvFile();

const email = (getArg("email") || "admin@xinchao.co.kr").toLowerCase().trim();
const password = getArg("password") || process.env.ADMIN_TEMP_PASSWORD;
const displayName = getArg("displayName") || "Xinchao Admin";

if (!password) {
  console.error("Missing password. Pass --password=... or set ADMIN_TEMP_PASSWORD.");
  process.exit(1);
}

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Check .env.");
  process.exit(1);
}

const { storage } = await import("../server/storage");
const { hashPassword } = await import("../server/auth");

const existingUser = await storage.getUserByEmail(email);
const hashedPassword = hashPassword(password);

if (existingUser) {
  const updated = await storage.updateUser(existingUser.id, {
    password: hashedPassword,
    displayName: existingUser.displayName || displayName,
    providerType: "email",
    role: "admin",
    tier: "premium",
    status: "active",
    passwordLastChangedAt: new Date(),
  });

  console.log(JSON.stringify({
    ok: true,
    action: "updated",
    id: updated?.id,
    email,
    role: updated?.role,
    status: updated?.status,
  }, null, 2));
  process.exit(0);
}

const created = await storage.createUser({
  email,
  password: hashedPassword,
  displayName,
  providerType: "email",
  providerId: null,
  role: "admin",
  tier: "premium",
  status: "active",
  passwordLastChangedAt: new Date(),
});

console.log(JSON.stringify({
  ok: true,
  action: "created",
  id: created.id,
  email,
  role: created.role,
  status: created.status,
}, null, 2));
