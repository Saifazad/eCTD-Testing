import React, { useRef, useState } from 'react';
import { uploadFile } from '../api/endpoints';

interface Props {
  sectionKey: string;
  country: string;
  sessionId: string;
  onUploadSuccess: (sectionKey: string, data: any) => void;
  onUploadError: (sectionKey: string, error: string) => void;
}

export const FileDropzone: React.FC<Props> = ({ sectionKey, country, sessionId, onUploadSuccess, onUploadError }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (file: File) => {
    setUploading(true);
    try {
      const resp = await uploadFile(sessionId, sectionKey, country, file);
      onUploadSuccess(sectionKey, resp.data);
    } catch (err: any) {
      onUploadError(sectionKey, err.response?.data?.detail || err.message);
    }
    setUploading(false);
  };

  return (
    <div
      className="dropzone p-2 border border-dashed rounded text-center cursor-pointer"
      style={{ borderColor: '#d0d7de', background: '#fafbfc' }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); }}
      onClick={() => inputRef.current?.click()}
    >
      <input type="file" ref={inputRef} className="d-none" onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }} />
      {uploading ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-cloud-arrow-up"></i>}
      <span className="ms-1">{uploading ? 'Uploading...' : 'Click/Drag'}</span>
    </div>
  );
};