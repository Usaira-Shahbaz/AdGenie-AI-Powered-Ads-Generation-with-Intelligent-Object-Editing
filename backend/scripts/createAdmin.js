const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const MONGO_URI = process.env.MONGODB_URI || process.env.MONGO_URI;

const userSchema = new mongoose.Schema({
  name: String, email: { type: String, unique: true }, password: String,
  role: { type: String, default: 'user' }, isActive: { type: Boolean, default: true },
  bio: String, location: String, phone: String, company: String, website: String,
  profileImage: String, resetToken: String, resetTokenExpire: Date, createdAt: { type: Date, default: Date.now }
});
const User = mongoose.model('User', userSchema);

async function main() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  const email = 'admin@adgenie.com';
  const password = '123123';
  const hashedPassword = await bcrypt.hash(password, 10);

  const existing = await User.findOne({ email });

  if (existing) {
    // Update existing user to admin
    existing.role = 'admin';
    existing.isActive = true;
    existing.password = hashedPassword;
    await existing.save();
    console.log(`✓ Existing user "${email}" updated to admin role.`);
  } else {
    await User.create({
      name: 'Admin',
      email,
      password: hashedPassword,
      role: 'admin',
      isActive: true,
      bio: 'AdGenie platform administrator.',
      company: 'AdGenie',
    });
    console.log(`✓ Admin user created: ${email}`);
  }

  console.log(`  Email:    ${email}`);
  console.log(`  Password: ${password}`);
  console.log(`  Role:     admin`);

  await mongoose.disconnect();
  process.exit(0);
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
