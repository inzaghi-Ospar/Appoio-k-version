import { supabase } from "@/integrations/supabase/client";

/**
 * Web Push Notifications (PWA)
 *
 * Fluxo:
 * 1. Usuário clica em "Ativar notificações" (precisa ser um gesto do usuário)
 * 2. Navegador pede permissão
 * 3. Criamos a inscrição (subscription) com a chave pública VAPID
 * 4. Salvamos a inscrição na tabela `push_subscriptions` do Supabase
 * 5. O servidor (Edge Function) usa essa inscrição para enviar push
 */

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined;

export type PushStatus = "unsupported" | "denied" | "default" | "granted" | "subscribed";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function isPushSupported(): boolean {
  return (
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

export function getPermissionStatus(): PushStatus {
  if (!isPushSupported()) return "unsupported";
  return Notification.permission as PushStatus;
}

/** Registra o service worker (chamado no main.tsx) */
export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!("serviceWorker" in navigator)) return null;
  try {
    return await navigator.serviceWorker.register("./sw.js");
  } catch (err) {
    console.error("Erro ao registrar service worker:", err);
    return null;
  }
}

/** Verifica se este dispositivo já tem inscrição ativa */
export async function isSubscribed(): Promise<boolean> {
  if (!isPushSupported()) return false;
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.getSubscription();
  return subscription !== null;
}

/**
 * Pede permissão e inscreve o dispositivo.
 * Deve ser chamado a partir de um clique do usuário.
 * Retorna true se inscreveu com sucesso.
 */
export async function subscribeToPush(userId?: string): Promise<boolean> {
  if (!isPushSupported()) {
    console.warn("Push não suportado neste navegador/dispositivo.");
    return false;
  }

  if (!VAPID_PUBLIC_KEY) {
    console.warn(
      "VITE_VAPID_PUBLIC_KEY não configurada. Gere as chaves VAPID e adicione no .env / Vercel."
    );
    return false;
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") return false;

  const registration = await navigator.serviceWorker.ready;

  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY).buffer as ArrayBuffer,
    });
  }

  const { data: { user } } = await supabase.auth.getUser();
  const uid = userId ?? user?.id;

  const { error } = await supabase.from("push_subscriptions").upsert(
    {
      user_id: uid ?? null,
      endpoint: subscription.endpoint,
      subscription: subscription.toJSON(),
      user_agent: navigator.userAgent,
    },
    { onConflict: "endpoint" }
  );

  if (error) {
    console.error("Erro ao salvar inscrição push:", error);
    return false;
  }

  return true;
}

/** Cancela a inscrição deste dispositivo */
export async function unsubscribeFromPush(): Promise<boolean> {
  if (!isPushSupported()) return false;
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.getSubscription();
  if (!subscription) return true;

  await supabase
    .from("push_subscriptions")
    .delete()
    .eq("endpoint", subscription.endpoint);

  return subscription.unsubscribe();
}
