import { Certificate } from "@psychology-crm/shared";
import { generatePdfWorker } from '../workers/pdfWorker.js';

export async function generateCertificateBuffer(certificate: Certificate, clientName: string): Promise<Buffer> {
  return await generatePdfWorker(certificate, clientName);
}
