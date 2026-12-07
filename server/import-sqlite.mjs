import { DatabaseSync } from 'node:sqlite';
import { isDeepStrictEqual } from 'node:util';
import { PrismaClient } from '@prisma/client';

const source = new DatabaseSync(process.argv[2] || 'prisma/shop.db', { readOnly: true });
const destination = new PrismaClient();
const tables = ['User', 'Category', 'Product', 'Session'];

try {
    source.exec('BEGIN');
    const counts = await destination.$transaction(async tx => {
        const counts = {};
        for (const table of tables) {
            const model = tx[table.toLowerCase()];
            if (await model.count()) throw new Error('Import requires empty destination tables.');
            const rows = source.prepare('SELECT * FROM "' + table + '"').all().map(row => {
                const record = { ...row };
                if (table === 'User') record.catalogImported = Boolean(record.catalogImported);
                if (table === 'Session') record.expiresAt = new Date(record.expiresAt);
                return record;
            });
            if (rows.length) await model.createMany({ data: rows });
            const saved = new Map((await model.findMany()).map(row => [row.id, row]));
            if (saved.size !== rows.length || rows.some(row => !isDeepStrictEqual(row, saved.get(row.id)))) {
                throw new Error('Data verification failed for ' + table);
            }
            counts[table] = rows.length;
        }
        return counts;
    }, { timeout: 60000 });
    console.log('Verified PostgreSQL records:', counts);
} finally {
    source.close();
    await destination.$disconnect();
}
