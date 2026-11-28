export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const {stagingConfig, stagingEnabled} = await import("./lib/staging");
  if (stagingEnabled()) {
    stagingConfig();
    const {verifyRuntimePilot,db} = await import("./lib/db");
    await verifyRuntimePilot();
    const {sql} = await import("drizzle-orm");
    await db().execute(sql`select 'session'::public.token_purpose from public.auth_tokens limit 0`);
    return;
  }
  if (process.env.QUIZOTAB_PILOT_PINS !== undefined) {
    const { verifyRuntimePilot } = await import("./lib/db");
    await verifyRuntimePilot();
  }
}
