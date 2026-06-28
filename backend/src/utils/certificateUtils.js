import { v4 as uuidv4 } from 'uuid';

export const generateCertificateNumber = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const unique = uuidv4().split('-')[0].toUpperCase();
  return `SC-${date}-${unique}`;
};
