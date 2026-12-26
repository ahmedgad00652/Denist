/**
 * Laravel Echo (Pusher protocol) bridge to the self-hosted Sockudo server on
 * the local clinic network. Sockudo is Pusher-protocol compatible, so Echo
 * uses its Pusher/reverb connector with pusher-js.
 * The app secret stays on the server. The browser reads only the public app key
 * from a same-origin runtime config file generated during offline installation.
 *
 * Private channels only:
 *   staff: clinic.dashboard, clinic.reception, clinic.appointments,
 *          clinic.waiting-list, clinic.patient.{patient_id}, clinic.inventory
 *   owner: clinic.financial.owner, clinic.backups, clinic.system-health
 */
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

type ClinicChannel = {
  listen: (event: string, callback: (payload: unknown) => void) => ClinicChannel;
};
type EchoLike = {
  private: (channel: string) => ClinicChannel;
  leave: (channel: string) => void;
  disconnect: () => void;
};
type RuntimeRealtimeConfig = { appKey: string; host: string; port: number; scheme: 'http' | 'https' };

let activeEcho: EchoLike | null = null;
let pendingConnection: Promise<EchoLike | null> | null = null;

export const STAFF_CHANNELS = ['clinic.dashboard', 'clinic.reception', 'clinic.appointments', 'clinic.waiting-list', 'clinic.inventory'];
export const OWNER_CHANNELS = ['clinic.financial.owner', 'clinic.backups', 'clinic.system-health'];

async function getRealtimeConfig(): Promise<RuntimeRealtimeConfig | null> {
  const envKey = import.meta.env.VITE_SOCKUDO_APP_KEY;
  if (envKey) {
    const scheme = (import.meta.env.VITE_SOCKUDO_SCHEME || window.location.protocol.replace(':', '')) as 'http' | 'https';
    return {
      appKey: envKey,
      host: import.meta.env.VITE_SOCKUDO_HOST || window.location.hostname,
      port: Number(import.meta.env.VITE_SOCKUDO_PORT || (scheme === 'https' ? 443 : 6001)),
      scheme,
    };
  }
  try {
    const response = await fetch('/realtime-config.json', { cache: 'no-store', credentials: 'same-origin' });
    if (!response.ok) return null;
    const config = await response.json() as RuntimeRealtimeConfig;
    return config.appKey ? config : null;
  } catch {
    return null;
  }
}

export async function connectDentalProRealtime(): Promise<EchoLike | null> {
  if (import.meta.env.VITE_DENTALPRO_SERVER_MODE !== 'lan') return null;
  if (activeEcho) return activeEcho;
  if (pendingConnection) return pendingConnection;

  pendingConnection = (async () => {
    const config = await getRealtimeConfig();
    if (!config) return null;
    const secure = config.scheme === 'https';
    const client = new Echo({
      broadcaster: 'reverb',
      namespace: false,
      client: new Pusher(config.appKey, {
        wsHost: config.host,
        wsPort: config.port,
        wssPort: config.port,
        forceTLS: secure,
        enabledTransports: secure ? ['wss'] : ['ws'],
        disableStats: true,
        cluster: 'mt1',
      }),
      key: config.appKey,
      wsHost: config.host,
      wsPort: config.port,
      wssPort: config.port,
      forceTLS: secure,
      enabledTransports: secure ? ['wss'] : ['ws'],
      authEndpoint: '/broadcasting/auth',
      auth: { headers: {} },
      withCredentials: true,
    } as never) as unknown as EchoLike;
    activeEcho = client;
    return client;
  })();

  try { return await pendingConnection; }
  finally { pendingConnection = null; }
}

/**
 * Subscribes to the given private clinic channels. Each handler receives the
 * event payload (identifiers, entity version, time). Screens must reconcile
 * the changed resource through the API; events are hints, not the truth.
 */
export async function subscribeToClinicChannels(
  channelNames: string[],
  handlers: Record<string, (payload: unknown) => void>,
): Promise<() => void> {
  const echo = await connectDentalProRealtime();
  if (!echo || channelNames.length === 0) return () => undefined;
  for (const channelName of channelNames) {
    const channel = echo.private(channelName);
    for (const [eventName, handler] of Object.entries(handlers)) channel.listen(`.${eventName}`, handler);
  }
  return () => {
    for (const channelName of channelNames) echo.leave(channelName);
  };
}

/** Kept for older call sites. Subscribes to the staff channels only. */
export async function subscribeToClinicEvents(
  _userId: string | number,
  handlers: Record<string, (payload: unknown) => void>,
): Promise<() => void> {
  return subscribeToClinicChannels(STAFF_CHANNELS, handlers);
}

export function disconnectDentalProRealtime(): void {
  activeEcho?.disconnect();
  activeEcho = null;
  pendingConnection = null;
}
