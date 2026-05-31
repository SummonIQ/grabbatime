import pg from 'pg';

let pool: pg.Pool | null = null;

function getPool(): pg.Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL is not set — cannot run e2e DB helpers');
    }
    pool = new pg.Pool({ connectionString, max: 3 });
  }
  return pool;
}

/**
 * Delete a test user and all associated data by email.
 * Cascading deletes handle related rows (subscriptions, meeting types, bookings, etc).
 */
export async function deleteTestUser(email: string): Promise<void> {
  const p = getPool();
  // Find the user first
  const res = await p.query('SELECT id FROM "user" WHERE email = $1', [email]);
  if (res.rows.length === 0) return;

  const userId = res.rows[0].id;

  // Delete in dependency order (child tables first)
  const tables = [
    'booking',
    'meeting_type',
    'availability',
    'calendar_connection',
    'subscription',
    'notification',
    'webhook_endpoint',
    'api_key',
    'workflow',
    'crm_integration',
    'custom_domain',
    'page_customization',
    'team_member',
    'session',
    'account',
    'verification',
  ];

  for (const table of tables) {
    try {
      await p.query(`DELETE FROM "${table}" WHERE "userId" = $1`, [userId]);
    } catch {
      // Table might not exist or column name might differ — skip
    }
  }

  // Finally delete the user
  await p.query('DELETE FROM "user" WHERE id = $1', [userId]);
}

/**
 * Delete multiple test users by email pattern.
 */
export async function cleanupTestUsers(emailPattern: string): Promise<void> {
  const p = getPool();
  const res = await p.query('SELECT email FROM "user" WHERE email LIKE $1', [emailPattern]);
  for (const row of res.rows) {
    await deleteTestUser(row.email);
  }
}

/**
 * Close the connection pool (call in globalTeardown).
 */
export async function closePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
