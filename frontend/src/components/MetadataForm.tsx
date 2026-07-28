import React from 'react';
import { Metadata } from '../types';

interface Props {
  metadata: Metadata;
  onChange: (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => void;
  onGenerate: () => void;
  loading: boolean;
}

export const MetadataForm: React.FC<Props> = ({ metadata, onChange, onGenerate, loading }) => {
  return (
    <div className="card mb-4">
      <div className="card-header">Step 1: Application Details</div>
      <div className="card-body">
        <div className="row g-3">
          <div className="col-md-3">
            <label className="form-label">Country</label>
            <select name="country" className="form-select" value={metadata.country} onChange={onChange}>
              <option value="sa">Saudi Arabia (sa)</option>
              <option value="ae">UAE (ae)</option>
              <option value="bh">Bahrain (bh)</option>
              <option value="kw">Kuwait (kw)</option>
              <option value="om">Oman (om)</option>
              <option value="qa">Qatar (qa)</option>
              <option value="ye">Yemen (ye)</option>
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label">Type</label>
            <select name="submission_type" className="form-select" value={metadata.submission_type} onChange={onChange}>
              <option value="new-nce">New NCE</option>
              <option value="new-gen">New Generic</option>
              <option value="extension">Extension</option>
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label">Unit</label>
            <select name="submission_unit" className="form-select" value={metadata.submission_unit} onChange={onChange}>
              <option value="initial">Initial</option>
              <option value="response">Response</option>
              <option value="additional-info">Additional Info</option>
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label">Applicant</label>
            <input type="text" name="applicant" className="form-control" value={metadata.applicant} onChange={onChange} />
          </div>
        </div>
        <div className="row g-3 mt-1">
          <div className="col-md-6">
            <label className="form-label">Product Name</label>
            <input type="text" name="product_name" className="form-control" value={metadata.product_name} onChange={onChange} />
          </div>
          <div className="col-md-6">
            <label className="form-label">Active Substance</label>
            <input type="text" name="active_substance" className="form-control" value={metadata.active_substance} onChange={onChange} />
          </div>
        </div>
        <div className="mt-3 text-end">
          <button className="btn btn-primary btn-lg" onClick={onGenerate} disabled={loading}>
            {loading ? <span className="spinner-border spinner-border-sm" /> : 'Generate Template'}
          </button>
        </div>
      </div>
    </div>
  );
};