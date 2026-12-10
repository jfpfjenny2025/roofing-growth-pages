"use server";

import { redirect } from "next/navigation";
import { createSandboxCheckout, createSandboxPortal } from "@/lib/billing/sandbox";
import { BILLING_PATH } from "@/lib/billing/sandbox-policy";

export async function startTestSubscription() {
  let target: string;
  try {
    target = await createSandboxCheckout();
  } catch {
    // Never log Stripe secrets, customer IDs, or raw provider errors.
    target = BILLING_PATH + "?error=sandbox";
  }
  redirect(target);
}

export async function manageTestSubscription() {
  let target: string;
  try {
    target = await createSandboxPortal();
  } catch {
    target = BILLING_PATH + "?error=sandbox";
  }
  redirect(target);
}
