import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { db, kvStore } from '@psychology-crm/db';
import { eq } from 'drizzle-orm';
import { decrypt } from '../utils/crypto.js';
import { logger } from '../utils/logger.js';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export class S3Service {
  static async getS3Client() {
    const settingsRow = await db.select().from(kvStore).where(eq(kvStore.key, 'settings')).limit(1);
    const settings = (settingsRow[0]?.value as any) || {};
    const config = settings.s3_config;

    if (!config || !config.s3_endpoint || !config.s3_region || !config.s3_bucket || !config.s3_access_key || !config.s3_secret_key) {
      return null;
    }

    try {
      const secretKey = decrypt(config.s3_secret_key);
      
      const client = new S3Client({
        region: config.s3_region,
        endpoint: config.s3_endpoint,
        credentials: {
          accessKeyId: config.s3_access_key,
          secretAccessKey: secretKey,
        },
        forcePathStyle: true 
      });

      return { client, bucket: config.s3_bucket, endpoint: config.s3_endpoint };
    } catch (e: any) {
      logger.warn({ err: e }, 'Failed to initialize S3 client with configured credentials');
      return null;
    }
  }

  static async uploadFile(fileBuffer: Buffer, mimetype: string, originalName: string): Promise<string> {
    const s3Data = await this.getS3Client();

    // If S3 is configured, upload to S3
    if (s3Data) {
      try {
        const { client, bucket, endpoint } = s3Data;
        const fileExtension = originalName.split('.').pop() || 'bin';
        const randomName = crypto.randomBytes(16).toString('hex');
        const fileName = `uploads/${randomName}.${fileExtension}`;

        const command = new PutObjectCommand({
          Bucket: bucket,
          Key: fileName,
          Body: fileBuffer,
          ContentType: mimetype,
        });

        await client.send(command);

        const cleanEndpoint = endpoint.replace(/\/$/, '');
        return `${cleanEndpoint}/${bucket}/${fileName}`;
      } catch (err: any) {
        logger.error({ err }, 'S3 upload failed, falling back to local storage');
      }
    }

    // Fallback: Local storage in public uploads directory
    try {
      const uploadsDir = path.resolve(process.cwd(), 'uploads');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      const fileExtension = (originalName.split('.').pop() || 'bin').replace(/[^a-zA-Z0-9]/g, '');
      const randomName = crypto.randomBytes(16).toString('hex');
      const fileName = `${randomName}.${fileExtension}`;
      const filePath = path.join(uploadsDir, fileName);

      fs.writeFileSync(filePath, fileBuffer);

      return `/api/uploads/${fileName}`;
    } catch (err: any) {
      logger.error({ err }, 'Local file upload fallback failed');
      throw new Error('Failed to upload file: ' + err.message);
    }
  }
}
