import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { users, agents, shareLinks } from "./schema";
import { nanoid } from "nanoid";

async function seed() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL is required");
    process.exit(1);
  }

  const client = postgres(url);
  const db = drizzle(client);

  const [user] = await db
    .insert(users)
    .values({
      email: "demo@example.com",
      name: "Demo User",
      emailVerified: new Date(),
    })
    .returning();

  const [agent] = await db
    .insert(agents)
    .values({
      ownerId: user.id,
      name: "Helpful Assistant",
      description: "A friendly assistant that answers questions.",
      systemPrompt:
        "You are a helpful assistant. Answer questions clearly and concisely.",
      model: "claude-sonnet-4-6",
    })
    .returning();

  await db.insert(shareLinks).values({
    agentId: agent.id,
    token: nanoid(21),
  });

  console.log("Seeded:", { userId: user.id, agentId: agent.id });
  await client.end();
}

seed();
