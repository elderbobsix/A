import { NextResponse } from 'next/server';
import { getDb } from '@/db';

export const runtime = 'nodejs';

const WALLET_PATTERN = /^0x[a-fA-F0-9]{40}$/;
const X_HANDLE_PATTERN = /^[A-Za-z0-9_]{1,15}$/;
const X_STATUS_PATH_PATTERN = /^\/([A-Za-z0-9_]{1,15})\/status\/(\d+)\/?$/;
const X_HOSTS = new Set(['x.com', 'www.x.com', 'twitter.com', 'www.twitter.com']);

type WaitlistPayload = {
  wallet?: unknown;
  xHandle?: unknown;
  quotePostUrl?: unknown;
  commentUrl?: unknown;
};

type NormalizedXLink = {
  handle: string;
  url: string;
};

function getText(value: unknown, maxLength: number) {
  return typeof value === 'string' && value.length <= maxLength ? value.trim() : '';
}

function normalizeXHandle(value: string) {
  return value.replace(/^@/, '').toLowerCase();
}

function normalizeXStatusUrl(value: string): NormalizedXLink | null {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    const match = url.pathname.match(X_STATUS_PATH_PATTERN);

    if (url.protocol !== 'https:' || !X_HOSTS.has(host) || !match) return null;

    return {
      handle: match[1].toLowerCase(),
      url: `https://x.com/${match[1].toLowerCase()}/status/${match[2]}`,
    };
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    let body: WaitlistPayload;
    try {
      const payload: unknown = await request.json();
      if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
        throw new Error('Invalid JSON object.');
      }
      body = payload as WaitlistPayload;
    } catch {
      return NextResponse.json(
        { ok: false, message: 'Send a valid JSON request.' },
        { status: 400 },
      );
    }

    const wallet = getText(body.wallet, 42);
    const xHandle = normalizeXHandle(getText(body.xHandle, 16));
    const quotePost = normalizeXStatusUrl(getText(body.quotePostUrl, 300));
    const comment = normalizeXStatusUrl(getText(body.commentUrl, 300));

    if (!WALLET_PATTERN.test(wallet)) {
      return NextResponse.json(
        { ok: false, message: 'Enter a valid EVM wallet address.' },
        { status: 400 },
      );
    }

    if (!X_HANDLE_PATTERN.test(xHandle)) {
      return NextResponse.json(
        { ok: false, message: 'Enter a valid X handle.' },
        { status: 400 },
      );
    }

    if (!quotePost) {
      return NextResponse.json(
        { ok: false, message: 'Enter a valid X Quote Post link.' },
        { status: 400 },
      );
    }

    if (!comment) {
      return NextResponse.json(
        { ok: false, message: 'Enter a valid X comment link.' },
        { status: 400 },
      );
    }

    if (quotePost.handle !== xHandle || comment.handle !== xHandle) {
      return NextResponse.json(
        { ok: false, message: 'The Quote Post and comment links must belong to the same X username.' },
        { status: 400 },
      );
    }

    if (quotePost.url === comment.url) {
      return NextResponse.json(
        { ok: false, message: 'Quote Post and comment links must be different.' },
        { status: 400 },
      );
    }

    const supabase = getDb();
    const normalizedWallet = wallet.toLowerCase();
    const { error } = await supabase
      .from('waitlist_entries')
      .insert({
        wallet_address: normalizedWallet,
        x_handle: xHandle,
        quote_post_url: quotePost.url,
        comment_url: comment.url,
      });

    if (error?.code === '23505') {
      return NextResponse.json(
        { ok: false, message: 'This wallet, X handle, or verification link is already registered.' },
        { status: 409 },
      );
    }

    if (error?.code === '23514') {
      return NextResponse.json(
        { ok: false, message: 'The submitted entry failed database validation.' },
        { status: 400 },
      );
    }

    if (error) throw error;

    return NextResponse.json({
      ok: true,
      message: 'Access granted. Your waitlist entry has been confirmed.',
    });
  } catch (error) {
    console.error('Waitlist submission failed:', error);
    return NextResponse.json(
      { ok: false, message: 'Signal interrupted. Please try again.' },
      { status: 500 },
    );
  }
}
