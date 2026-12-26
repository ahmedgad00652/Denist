import Constants from 'expo-constants';

/** Clinic LAN base URL. Change it on the login screen if the server name differs. */
export const DEFAULT_API_BASE: string =
  (Constants.expoConfig?.extra as { apiBaseUrl?: string } | undefined)?.apiBaseUrl ?? 'https://dentalpro.local';
