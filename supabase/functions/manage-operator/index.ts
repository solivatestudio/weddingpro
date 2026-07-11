import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (request) => {
  try {
    if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const url = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const service = createClient(url, serviceKey);
  const token = request.headers.get("Authorization")?.replace("Bearer ", "");
  if (!token) return Response.json({ error: "Unauthorized" }, { status: 401, headers: corsHeaders });

  const { data: { user } } = await service.auth.getUser(token);
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401, headers: corsHeaders });
  const { data: profile } = await service.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin") return Response.json({ error: "Admin only" }, { status: 403, headers: corsHeaders });

  const body = await request.json();
  const code = String(body.operatorCode ?? "").trim().toLowerCase();
  if (!/^op-[a-z0-9]{6,20}$/.test(code)) {
    return Response.json({ error: "Kode operator tidak valid." }, { status: 400, headers: corsHeaders });
  }

  if (body.action === "delete") {
    const { data: operator } = await service.from("operators").select("pin").eq("id", code).maybeSingle();
    if (!operator) return Response.json({ error: "Operator tidak ditemukan." }, { status: 404, headers: corsHeaders });
    if (operator.pin) {
      const { error: authError } = await service.auth.admin.deleteUser(operator.pin);
      // Legacy PIN records have no linked Auth user; their table record may still be removed.
      if (authError && authError.message !== "User not found") console.warn("Auth user cleanup skipped:", authError.message);
    }
    const { error: deleteError } = await service.from("operators").delete().eq("id", code);
    if (deleteError) return Response.json({ error: deleteError.message }, { status: 500, headers: corsHeaders });
    return Response.json({ ok: true }, { headers: corsHeaders });
  }

  const name = String(body.name ?? "").trim();
  const pin = String(body.pin ?? "");
  if (name.length < 2 || name.length > 80 || !/^\d{6,12}$/.test(pin)) {
    return Response.json({ error: "Nama atau PIN tidak valid. PIN harus 6–12 digit." }, { status: 400, headers: corsHeaders });
  }

  const email = `operator-${code}@operator.webnikah.local`;
  const { data: created, error: createError } = await service.auth.admin.createUser({
    email, password: pin, email_confirm: true, user_metadata: { operator_name: name },
  });
  if (createError || !created.user) return Response.json({ error: createError?.message ?? "Gagal membuat akun." }, { status: 400, headers: corsHeaders });

  const userId = created.user.id;
  const { error: profileError } = await service.from("profiles").insert({ id: userId, role: "operator" });
  const { error: operatorError } = await service.from("operators").insert({ id: code, name, pin: userId });
  if (profileError || operatorError) {
    await service.auth.admin.deleteUser(userId);
    return Response.json({ error: "Gagal menyimpan operator." }, { status: 500, headers: corsHeaders });
  }
    return Response.json({ operator: { id: code, name } }, { headers: corsHeaders });
  } catch (error) {
    console.error("manage-operator failed:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500, headers: corsHeaders },
    );
  }
});
