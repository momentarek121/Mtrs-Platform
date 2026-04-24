/**
 * MTRS BJJ — Database Seed Script
 *
 * Run this ONCE after setting up your Neon database:
 *   DATABASE_URL="postgresql://..." pnpm --filter @workspace/scripts run seed
 *
 * This creates the super admin user.
 */
import { Pool } from "pg";
import bcrypt from "bcryptjs";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error("ERROR: DATABASE_URL environment variable is required.");
  console.error("Usage: DATABASE_URL='postgresql://...' pnpm --filter @workspace/scripts run seed");
  process.exit(1);
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@mtrs.app";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";
const ADMIN_NAME = process.env.ADMIN_NAME || "MTRS Admin";

async function seed() {
  const client = await pool.connect();

  try {
    console.log("🔗 Connected to database.");

    // Check if admin already exists
    const existing = await client.query(
      "SELECT id FROM admin_users WHERE email = $1",
      [ADMIN_EMAIL],
    );

    if (existing.rows.length > 0) {
      console.log(`✅ Admin user already exists: ${ADMIN_EMAIL}`);
      return;
    }

    // Create admin user
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);
    await client.query(
      `INSERT INTO admin_users (name, email, password, role, is_active)
       VALUES ($1, $2, $3, 'super_admin', true)`,
      [ADMIN_NAME, ADMIN_EMAIL, hashedPassword],
    );

    console.log("✅ Admin user created successfully!");
    console.log(`   Email:    ${ADMIN_EMAIL}`);
    console.log(`   Password: ${ADMIN_PASSWORD}`);
    console.log("");
    console.log("⚠️  IMPORTANT: Change the admin password immediately after first login!");
    console.log("   Go to: Admin Panel → Settings → Change Password");

    // Seed default site settings
    const settingsExist = await client.query(
      "SELECT COUNT(*) FROM site_settings",
    );

    if (parseInt(settingsExist.rows[0].count) === 0) {
      await client.query(`
        INSERT INTO site_settings (key, value) VALUES
        ('site_name', 'MTRS BJJ'),
        ('site_tagline', 'Team Momen Tarek — Brazilian Jiu-Jitsu'),
        ('contact_email', '${ADMIN_EMAIL}'),
        ('instagram_url', 'https://www.instagram.com/mtrs_bjj')
        ON CONFLICT (key) DO NOTHING
      `);
      console.log("✅ Default site settings created.");
    }

  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
