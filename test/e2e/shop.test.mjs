import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createInterface } from 'node:readline';
import test from 'node:test';
import { chromium } from 'playwright';
import { testDatabase } from '../support/database.mjs';

test('customer catalog in Chromium', { timeout: 120000 }, async t => {
    const { datasourceUrl } = await testDatabase(t);
    const server = spawn(process.execPath, ['--import', './test/support/dummyjson-feed.mjs', 'server/index.mjs'], {
        env: { ...process.env, HOST: '127.0.0.1', PORT: '0', DATABASE_URL: datasourceUrl,
            JWT_SECRET: 'test-only-signing-key-for-browser-tests' },
        stdio: ['ignore', 'pipe', 'inherit'],
    });
    const exited = once(server, 'exit');
    try {
        const lines = createInterface({ input: server.stdout });
        let base;
        for await (const line of lines) {
            if (line.startsWith('Shop listening on ')) {
                base = line.slice('Shop listening on '.length);
                break;
            }
        }
        assert.ok(base, 'Shop server must start before launching Chromium');
        const browser = await chromium.launch();
        try {
            const page = await browser.newPage();
            await page.goto(base + '/#/catalog');
            await page.getByRole('button', { name: 'Sign up' }).click();
            async function enterCredentials() {
                await page.getByLabel('Email address').fill('browser@example.test');
                await page.getByLabel('Password').fill('browser-test-password');
            }
            await enterCredentials();
            await page.getByRole('button', { name: 'Create account' }).click();
            await page.getByText('30 products', { exact: true }).waitFor();
            await page.getByRole('link', { name: 'Add product' }).click();
            await page.getByLabel('Name', { exact: true }).fill('Travel mug');
            await page.getByLabel('Price ($)').fill('14.95');
            await page.getByLabel('Description').fill('Insulated steel');
            await page.getByRole('button', { name: 'Create', exact: true }).click();
            await page.getByRole('heading', { name: 'Travel mug' }).waitFor();
            await page.getByRole('link', { name: 'Edit', exact: true }).click();
            assert.equal(await page.getByLabel('Description').inputValue(), 'Insulated steel');
            await page.getByLabel('Name', { exact: true }).fill('Steel travel mug');
            await page.getByRole('button', { name: 'Save' }).click();
            await page.getByRole('heading', { name: 'Steel travel mug' }).waitFor();
            await page.getByRole('button', { name: 'Sign out' }).click();
            await enterCredentials();
            await page.getByRole('button', { name: 'Sign in', exact: true }).click();
            await page.getByRole('searchbox').fill('INSULATED');
            await page.getByText('1 product', { exact: true }).waitFor();
            await page.getByRole('heading', { name: 'Steel travel mug' }).waitFor();
            const remove = page.getByRole('button', { name: 'Delete Steel travel mug' });
            await remove.click();
            const dialog = page.getByRole('alertdialog');
            await dialog.getByRole('button', { name: 'Cancel' }).click();
            await remove.click();
            await dialog.getByRole('button', { name: 'Delete', exact: true }).click();
            await page.getByText('No results found').waitFor();
            await page.reload();
            await page.getByText('30 products', { exact: true }).waitFor();
            await page.getByRole('searchbox').fill('Steel travel mug');
            await page.getByText('No results found').waitFor();
        } finally {
            await browser.close();
        }
    } finally {
        server.kill();
        await exited;
    }
});
