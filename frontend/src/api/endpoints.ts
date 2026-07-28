import api from './client';
import { Metadata } from '../types';

export const generateTemplate = (data: Metadata) => api.post('/generate', data);
export const uploadFile = (sessionId: string, section: string, country: string, file: File) => {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('section', section);
  fd.append('country', country);
  return api.post(`/upload/${sessionId}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
};
export const publishSequence = (sessionId: string, data: any) => api.post(`/publish/${sessionId}`, data);
export const downloadPackage = (sessionId: string) => api.get(`/download/${sessionId}`, { responseType: 'blob' });