
import { z } from 'zod';

export interface CertificateTextElement {
  x: number;
  y: number;
  fontSize: number;
  color: string;
}

export interface CertificateQRElement {
  x: number;
  y: number;
  size: number;
}

export interface CertificateConfig {
  backgroundUrl: string;
  elements: {
    clientName: CertificateTextElement;
    courseName: CertificateTextElement;
    date: CertificateTextElement;
    serialId: CertificateTextElement;
    qrCode: CertificateQRElement;
  };
}

export interface Certificate {
  id: string;
  courseNames: string;
  date: string;
  academicHours: number;
  fileUrl?: string;
}

export interface CourseProgramModule {
  title: string;
  description?: string;
  topics?: string[];
}

export interface CourseItem {
  id: string;
  title: string;
  subtitle: string;
  type: string;
  category: string;
  targetAudience: string;
  format: string;
  price: number;
  duration: string;
  description: string;
  cloudLink: string;
  features: string[];
  youtubeVideoId?: string;
  vkVideoUrl?: string;
  academicHours: number;
  fileUrl?: string;
  productType?: string;
  actionType?: 'direct_buy' | 'details_first';
}
