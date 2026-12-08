import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { PrismaClient } from '@prisma/client';

export async function testDatabase(t) {
    const url = new URL(process.env.TEST_DATABASE_URL || process.env.DATABASE_URL);
    const schema = 'shop_test_' + randomUUID().replaceAll('-', '');
    url.searchParams.set('schema', schema);
    const datasourceUrl = url.toString();
    const db = new PrismaClient({ datasourceUrl });
    await db.$executeRawUnsafe(`CREATE SCHEMA "${schema}"`);
    t.after(async () => {
        try { await db.$executeRawUnsafe(`DROP SCHEMA "${schema}" CASCADE`); }
        finally { await db.$disconnect(); }
    });
    execFileSync('npm', ['run', 'db:migrate'], {
        env: { ...process.env, DATABASE_URL: datasourceUrl },
    });
    return { db, datasourceUrl };
}
