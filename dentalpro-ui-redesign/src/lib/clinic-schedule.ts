// Appointments last 30 minutes. Midnight is the exclusive end of the clinic day.
export const CLINIC_OPEN_MINUTES = 9 * 60;
export const CLINIC_CLOSE_MINUTES = 24 * 60;
export const CLINIC_SLOT_MINUTES = 30;

export const CLINIC_TIME_SLOTS = Array.from(
  { length: (CLINIC_CLOSE_MINUTES - CLINIC_OPEN_MINUTES) / CLINIC_SLOT_MINUTES },
  (_, index) => {
    const minutes = CLINIC_OPEN_MINUTES + index * CLINIC_SLOT_MINUTES;
    const hour = Math.floor(minutes / 60);
    return `${String(hour % 12 || 12).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
  },
);
