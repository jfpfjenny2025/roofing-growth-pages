"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenant } from "@/lib/auth";
import { leadStatusUpdateSchema } from "@/lib/validations/lead";

export async function updateLeadStatus(formData: FormData) {
  const parsed = leadStatusUpdateSchema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
  });
  if (!parsed.success) return;

  const current = await getCurrentTenant();
  if (!current) return;

  const supabase = await createClient();
  // RLS double-checks tenant ownership; we also scope by tenant_id explicitly.
  await supabase
    .from("leads")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.id)
    .eq("tenant_id", current.tenant.id);

  revalidatePath("/leads");
  revalidatePath("/dashboard");
}
