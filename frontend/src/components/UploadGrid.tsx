import React from 'react';
import { SectionConfig, UploadedFileInfo } from '../types';
import { FolderTree } from './FolderTree';

interface Props {
  sections: Record<string, SectionConfig>;
  sessionId: string;
  country: string;
  uploadedFiles: Record<string, UploadedFileInfo>;
  onUploadSuccess: (key: string, data: any) => void;
  onUploadError: (key: string, error: string) => void;
  productName: string;
  sequence: string;
}

export const UploadGrid: React.FC<Props> = ({
  sections,
  sessionId,
  country,
  uploadedFiles,
  onUploadSuccess,
  onUploadError,
  productName,
  sequence,
}) => {
  return (
    <FolderTree
      sections={sections}
      sessionId={sessionId}
      country={country}
      uploadedFiles={uploadedFiles}
      onUploadSuccess={onUploadSuccess}
      onUploadError={onUploadError}
      productName={productName}
      sequence={sequence}
    />
  );
};