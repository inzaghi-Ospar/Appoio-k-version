import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
// @ts-ignore - web-push não tem tipos para Deno
import webpush from "https://esm.sh/web-push@3.6.7";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PushPayload {
  title: string;
  body: string;
  url?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Autenticação: exige a service_role key (chamadas internas confiáveis)
    const authHeader = req.headers.get("Authorization");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!authHeader || authHeader !== `Bearer ${serviceKey}`) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const vapidPublic = Deno.env.get("VAPID_PUBLIC_KEY");
    const vapidPrivate = Deno.env.get("VAPID_PRIVATE_KEY");
    const vapidSubject = Deno.env.get("VAPID_SUBJECT") ?? "mailto:contato@appoio.app";

    if (!vapidPublic || !vapidPrivate) {
      console.error("[send-push] Chaves VAPID não configuradas (VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY)");
      return new Response(JSON.stringify({ error: "VAPID keys not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    webpush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);

    const { user_id, title, body, url } = await req.json();
    if (!title || !body) {
      return new Response(JSON.stringify({ error: "title e body são obrigatórios" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const payload: PushPayload = { title, body, url: url ?? "./" };

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      serviceKey ?? ""
    );

    let query = supabase.from("push_subscriptions").select("id, endpoint, subscription");
    if (user_id) query = query.eq("user_id", user_id);

    const { data: subs, error } = await query;
    if (error) throw error;

    console.log(`[send-push] Enviando para ${subs?.length ?? 0} dispositivo(s)`);

    let sent = 0;
    let removed = 0;

    for (const sub of subs ?? []) {
      try {
        await webpush.sendNotification(sub.subscription, JSON.stringify(payload));
        sent++;
      } catch (err) {
        const status = (err as { statusCode?: number }).statusCode;
        console.error(`[send-push] Falha no envio (status ${status}):`, err);
        // 410 Gone / 404: inscrição expirada — remove do banco
        if (status === 410 || status === 404) {
          await supabase.from("push_subscriptions").delete().eq("id", sub.id);
          removed++;
        }
      }
    }

    return new Response(
      JSON.stringify({ sent, removed, total: subs?.length ?? 0 }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("[send-push] Erro interno:", err);
    return new Response(JSON.stringify({ error: "Internal error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
