import { PrismaClient } from '@prisma/client';

const email = process.argv[2]?.trim().toLowerCase();
if (!email) throw new Error('Provide a registered email address: npm run admin -- email');
const db = new PrismaClient();
try {
    const result = await db.user.updateMany({ where: { email }, data: { role: 'ADMIN' } });
    if (!result.count) throw new Error('User not found.');
    console.log('Granted the ADMIN role to ' + email);
} finally {
    await db.$disconnect();
}
