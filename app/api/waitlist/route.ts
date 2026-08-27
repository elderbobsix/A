import { env } from 'cloudflare:workers';
import { NextResponse } from 'next/server';

const WALLET_PATTERN = /^0x[a-fA-F0-9]{40}$/;

let schemaReady: Promise<void> | undefined;

function ensureSchema() {
  if (!schemaReady) {
    schemaReady = env.DB.batch([
      env.DB.prepare(`
        CREATE TABLE IF NOT EXISTS waitlist_entries (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          wallet_address TEXT NOT NULL,
          created_at TEXT NOT NULL
        )
      `),
      env.DB.prepare(`
        CREATE UNIQUE INDEX IF NOT EXISTS idx_waitlist_wallet_address
        ON waitlist_entries(wallet_address)
      `),
      env.DB.prepare('PRAGMA optimize'),
    ]).then(() => undefined).catch((error) => {
      schemaReady = undefined;
      throw error;
    });
  }

  return schemaReady;
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const wallet = body && typeof body === 'object' && 'wallet' in body && typeof body.wallet === 'string'
      ? body.wallet.trim()
      : '';

    if (!WALLET_PATTERN.test(wallet)) {
      return NextResponse.json(
        { ok: false, message: 'Enter a valid EVM wallet address.' },
        { status: 400 },
      );
    }

    await ensureSchema();

    const normalizedWallet = wallet.toLowerCase();
    const result = await env.DB.prepare(`
      INSERT OR IGNORE INTO waitlist_entries (wallet_address, created_at)
      VALUES (?, ?)
    `).bind(normalizedWallet, new Date().toISOString()).run();

    const duplicate = result.meta.changes === 0;

    return NextResponse.json({
      ok: true,
      duplicate,
      message: duplicate
        ? 'This address is already in the archive.'
        : 'Access granted. Your address has been archived.',
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Signal interrupted. Please try again.' },
      { status: 500 },
    );
  }
}
