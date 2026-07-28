export interface SectionConfig {
  name: string;
  exts: string[];
  mandatory: boolean;
  folder: string;
}

export interface Metadata {
  country: string;
  applicant: string;
  product_name: string;
  active_substance: string;
  app_number: string;
  sequence: string;
  submission_type: string;
  submission_unit: string;
  procedure: string;
  related_sequence?: string;
}

export interface UploadedFileInfo {
  stored_filename: string;
  checksum: string;
  leaf_id: string;
  relative_path: string;
}