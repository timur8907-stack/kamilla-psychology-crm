import { env } from "../config/env.js";
import { db } from '@psychology-crm/db';
import { kvStore } from '@psychology-crm/db';
import { eq } from 'drizzle-orm';

let accessToken: string | null = null;
let tokenExpiresAt: number = 0;

async function getZoomCredentials() {
  const settingsRow = await db.select().from(kvStore).where(eq(kvStore.key, 'settings'));
  const settings = (settingsRow[0]?.value as any) || {};
  
  const accountId = settings.zoomAccountId || env.ZOOM_ACCOUNT_ID;
  const clientId = settings.zoomClientId || env.ZOOM_CLIENT_ID;
  const clientSecret = settings.zoomClientSecret || env.ZOOM_CLIENT_SECRET;

  return { accountId, clientId, clientSecret };
}

async function getZoomAccessToken(accountId: string, clientId: string, clientSecret: string): Promise<string> {
  if (accessToken && Date.now() < tokenExpiresAt) {
    return accessToken;
  }

  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  
  const response = await fetch(`https://zoom.us/oauth/token?grant_type=account_credentials&account_id=${accountId}`, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to get Zoom token: ${response.status} ${errorText}`);
  }

  const data = await response.json() as any;
  accessToken = data.access_token;
  tokenExpiresAt = Date.now() + (data.expires_in - 60) * 1000;
  
  return accessToken!;
}

export async function createZoomMeeting(topic: string, startTime: Date, durationMinutes: number): Promise<string> {
  const { accountId, clientId, clientSecret } = await getZoomCredentials();

  if (!accountId || !clientId || !clientSecret) {
    throw new Error("Zoom credentials missing or incomplete");
  }

  try {
    const token = await getZoomAccessToken(accountId, clientId, clientSecret);
    const response = await fetch('https://api.zoom.us/v2/users/me/meetings', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        topic: topic,
        type: 2, // Scheduled meeting
        start_time: startTime.toISOString(),
        duration: durationMinutes,
        timezone: 'Europe/Moscow',
        settings: {
          host_video: true,
          participant_video: true,
          join_before_host: true,
          mute_upon_entry: true,
          waiting_room: true
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to create Zoom meeting: ${response.status} ${errorText}`);
    }

    const data = await response.json() as any;
    return data.join_url;
  } catch (error) {
    console.error("Zoom API Error:", error);
    throw error;
  }
}
