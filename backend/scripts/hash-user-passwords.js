/**
 * One-time script: bcrypt-hash plain-text passwords in the users table.
 * Run after importing manual SQL data with plain passwords.
 *
 * Usage: node scripts/hash-user-passwords.js
 */
require('dotenv').config();

const { connectDatabase, sequelize, User } = require('../src/models');
const { hashPassword } = require('../src/utils/password');

const isBcryptHash = (value) =>
  typeof value === 'string' && /^\$2[aby]?\$/.test(value);

const run = async () => {
  await connectDatabase();

  const users = await User.scope('withPassword').findAll();
  let updated = 0;

  for (const user of users) {
    if (isBcryptHash(user.password)) {
      continue;
    }

    const hashed = await hashPassword(user.password);
    await user.update({ password: hashed });
    updated += 1;
    console.log(`Hashed password for user id=${user.id} (${user.email})`);
  }

  console.log(`Done. Updated ${updated} user(s).`);
  await sequelize.close();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
