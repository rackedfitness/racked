"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { containsObjectionable } from "@/lib/contentFilter";

function usernameFromEmail(email: string) {
  return email.split("@")[0].toLowerCase().replace(/[^a-z0-9_]/g, "");
}

async function getOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}

export async function login(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/", "layout");
  redirect("/");
}

export async function signup(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const displayName = String(formData.get("displayName") ?? "");
  const username = usernameFromEmail(email);

  // Enforced server-side too, not just via the checkbox's `required` attribute
  // client-side, since a raw request could otherwise skip it entirely.
  if (formData.get("agreeToTerms") !== "on") {
    redirect(`/signup?error=${encodeURIComponent("You must confirm you're 13+ and agree to the Terms and Privacy Policy.")}`);
  }
  if (containsObjectionable(displayName) || containsObjectionable(username)) {
    redirect(`/signup?error=${encodeURIComponent("That name or email contains language that isn't allowed on Racked.")}`);
  }
  // NIST SP 800-63B: at least 8 characters, long passphrases allowed, no
  // arbitrary composition rules. (Also set the same minimum in Supabase's
  // Auth settings, which is what actually enforces it for API sign-ups.)
  if (password.length < 8 || password.length > 128) {
    redirect(`/signup?error=${encodeURIComponent("Password must be between 8 and 128 characters.")}`);
  }

  const supabase = await createClient();
  const origin = await getOrigin();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { username, display_name: displayName || username },
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });

  if (error) {
    redirect(`/signup?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/", "layout");
  redirect("/");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
