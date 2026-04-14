import { db } from "./db";
import { users, partnerManagers } from "@shared/schema";
import { eq, and } from "drizzle-orm";

const PARTNER_MANAGER_SEEDS = [
  { email: "orasis@naver.com", partnerId: "youtuber-seodori" },
];

export async function seedPartnerManagers() {
  for (const seed of PARTNER_MANAGER_SEEDS) {
    try {
      const [foundUser] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, seed.email))
        .limit(1);

      if (!foundUser) {
        console.log(`[seed-pm] User ${seed.email} not found, skipping`);
        continue;
      }

      const existing = await db
        .select({ id: partnerManagers.id })
        .from(partnerManagers)
        .where(
          and(
            eq(partnerManagers.userId, foundUser.id),
            eq(partnerManagers.partnerId, seed.partnerId)
          )
        )
        .limit(1);

      if (existing.length > 0) {
        console.log(`[seed-pm] ${seed.email} already registered as ${seed.partnerId} manager`);
        continue;
      }

      await db.insert(partnerManagers).values({
        userId: foundUser.id,
        partnerId: seed.partnerId,
      });

      console.log(`[seed-pm] Registered ${seed.email} as ${seed.partnerId} manager`);
    } catch (err) {
      console.error(`[seed-pm] Failed for ${seed.email} / ${seed.partnerId}:`, err);
    }
  }
}
