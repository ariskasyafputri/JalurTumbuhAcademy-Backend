import { execute, pool, queryOne } from '../src/config/db';
import { env } from '../src/config/env';
import { hashPassword } from '../src/utils/auth';

async function main() {
  if (env.ADMIN_PASSWORD.length < 8) throw new Error('ADMIN_PASSWORD minimal 8 karakter di .env');
  const email = env.ADMIN_EMAIL.toLowerCase();
  const existing = await queryOne('SELECT id FROM users WHERE email = ?', [email]);
  if (existing) {
    console.log(`[SKIP] admin sudah ada: ${email}`);
  } else {
    await execute("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')", [
      env.ADMIN_NAME,
      email,
      await hashPassword(env.ADMIN_PASSWORD),
    ]);
    console.log(`[OK] admin dibuat: ${email}`);
  }
  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
