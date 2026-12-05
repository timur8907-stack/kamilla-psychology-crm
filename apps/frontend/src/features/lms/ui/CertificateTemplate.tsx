import { Certificate } from '@/src/entities/Client';
import { Document, Page, Text, Image, StyleSheet } from '@react-pdf/renderer';


interface CertificateTemplateProps {
  certificate: Certificate | null;
  clientName: string;
}

const styles = StyleSheet.create({
  page: { position: 'relative', backgroundColor: '#fafaf9' },
  imageBackground: { position: 'absolute', width: '100%', height: '100%' },
  clientName: { position: 'absolute', whiteSpace: 'nowrap' },
  courseName: { position: 'absolute', whiteSpace: 'nowrap' },
  date: { position: 'absolute', whiteSpace: 'nowrap' },
  serialId: { position: 'absolute', whiteSpace: 'nowrap' },
  qrPlaceholder: { position: 'absolute', whiteSpace: 'nowrap' }
});

export const CertificateTemplate = ({ 
  certificate, 
  clientName 
}: CertificateTemplateProps) => {
  if (!certificate) return null;

  const config = {
    backgroundUrl: '',
    elements: {
      clientName: {x: 50, y: 30, fontSize: 48, color: '#1c1917'},
      courseName: {x: 50, y: 50, fontSize: 24, color: '#44403c'},
      date: {x: 30, y: 70, fontSize: 18, color: '#44403c'},
      serialId: {x: 70, y: 70, fontSize: 18, color: '#44403c'},
      qrCode: {x: 85, y: 85, size: 80}
    }
  };

  return (
    <Document>
      <Page size="A4" orientation="landscape" style={styles.page}>
        {config.backgroundUrl && (
          <Image style={styles.imageBackground} src={config.backgroundUrl} />
        )}

        <Text style={[styles.clientName, { left: `${config.elements.clientName.x}%`, top: `${config.elements.clientName.y}%`, fontSize: config.elements.clientName.fontSize, color: config.elements.clientName.color }]}>
          {clientName}
        </Text>
        
        <Text style={[styles.courseName, { left: `${config.elements.courseName.x}%`, top: `${config.elements.courseName.y}%`, fontSize: config.elements.courseName.fontSize, color: config.elements.courseName.color }]}>
          {certificate.courseNames}
        </Text>
        
        <Text style={[styles.date, { left: `${config.elements.date.x}%`, top: `${config.elements.date.y}%`, fontSize: config.elements.date.fontSize, color: config.elements.date.color }]}>
          {certificate.date}
        </Text>
        
        <Text style={[styles.serialId, { left: `${config.elements.serialId.x}%`, top: `${config.elements.serialId.y}%`, fontSize: config.elements.serialId.fontSize, color: config.elements.serialId.color }]}>
          CERT-{certificate.id}
        </Text>

        <Text style={[styles.qrPlaceholder, { left: `${config.elements.qrCode.x}%`, top: `${config.elements.qrCode.y}%`, fontSize: 12, color: '#999' }]}>
          [QR: https://mevlutova.ru/verify?cert={certificate.id}]
        </Text>
      </Page>
    </Document>
  );
};
