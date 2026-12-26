import { downloadDocumentFile } from '../lib/dentalpro-api';

export type ClinicStoredFile = {
  id: string;
  patientId: string;
  visitId?: string;
  category: 'X-ray' | 'Clinical photo' | 'Consent' | 'Referral' | 'Other';
  title: string;
  notes: string;
  fileName: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
};

export async function getClinicFile(id: string): Promise<Blob | null> {
  const numericId = Number(id.replace(/^DOC-/, ''));
  if (!Number.isSafeInteger(numericId) || numericId < 1) return null;
  return downloadDocumentFile(numericId);
}
