'use server';

import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { checkSignInRateLimit } from '@/lib/rate-limit';
import { siteUrl } from '@/lib/siteUrl';

export type AuthActionResult = { ok: true } | { ok: false; message: string };

const signUpSchema = z.object({
  name: z.string().trim().min(1, 'Please enter your name.'),
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

const signInSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
});

export async function signUp(input: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthActionResult> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { display_name: parsed.data.name } },
  });

  if (error) return { ok: false, message: error.message };
  return { ok: true };
}

export async function signIn(input: {
  email: string;
  password: string;
}): Promise<AuthActionResult> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  }

  const rateLimit = await checkSignInRateLimit(parsed.data.email);
  if (!rateLimit.success) {
    return {
      ok: false,
      message: `Too many attempts. Try again in ${rateLimit.retryAfterSeconds} seconds.`,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) return { ok: false, message: 'Incorrect email or password.' };
  return { ok: true };
}

export async function signOut(): Promise<AuthActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) return { ok: false, message: error.message };
  return { ok: true };
}

const emailSchema = z.string().trim().email('Enter a valid email address.');

export async function requestPasswordReset(email: string): Promise<AuthActionResult> {
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid email.' };
  }

  const supabase = await createClient();
  // Supabase never reveals whether the address has an account — the caller
  // sees the same success response either way, so this can't be used to
  // enumerate registered emails.
  await supabase.auth.resetPasswordForEmail(parsed.data, {
    redirectTo: `${siteUrl()}/auth/reset/confirm`,
  });
  return { ok: true };
}

// confirmPasswordReset is NOT a Server Action: the reset link establishes a
// recovery session client-side (Supabase exchanges it via the browser
// client on landing), so app/auth/reset/confirm/page.tsx calls
// supabase.auth.updateUser() directly with the browser client rather than
// going through a cookie-based server client that never sees that session.
