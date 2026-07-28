import React, { useState } from 'react';
import { MetadataForm } from './components/MetadataForm';
import { UploadGrid } from './components/UploadGrid';
import { Metadata, SectionConfig, UploadedFileInfo } from './types';
import { generateTemplate, publishSequence, downloadPackage } from './api/endpoints';

const App: React.FC = () => {
  const [metadata, setMetadata] = useState<Metadata>({
    country: 'sa',
    applicant: 'Sun Pharma',
    product_name: 'Julite 500mg',
    active_substance: 'Sibutramine',
    app_number: 'PENDING',
    sequence: '0000',
    submission_type: 'new-gen',
    submission_unit: 'initial',
    procedure: 'gcc',
  });
  const [publishMetadata, setPublishMetadata] = useState({
    app_number: 'PENDING',
    sequence: '0000',
    related_sequence: '',
    procedure: 'gcc',
  });
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sections, setSections] = useState<Record<string, SectionConfig>>({});
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, UploadedFileInfo>>({});
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [zipUrl, setZipUrl] = useState<string | null>(null);

  const addLog = (msg: string) => setLogs(prev => [...prev, `[${new Date().toTimeString().slice(0,8)}] ${msg}`]);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const resp = await generateTemplate(metadata);
      setSessionId(resp.data.session_id);
      setSections(resp.data.sections);
      setUploadedFiles({});
      setZipUrl(null);
      addLog('Template generated successfully!');
    } catch (e: any) {
      addLog('Generation failed: ' + e.message);
    }
    setLoading(false);
  };

  const handleUploadSuccess = (key: string, data: any) => {
    setUploadedFiles(prev => ({ ...prev, [key]: data }));
    addLog(`Uploaded ${data.stored_filename} to ${key}`);
    if (data.warnings && data.warnings.length > 0) {
      data.warnings.forEach((warn: string) => {
        addLog(`[BP Warning] ${warn}`);
      });
    }
  };

  const handleUploadError = (key: string, error: string) => {
    addLog(`Upload failed (${key}): ${error}`);
  };

  const handlePublish = async () => {
    if (!sessionId) return;
    setLoading(true);
    try {
      const resp = await publishSequence(sessionId, publishMetadata);
      addLog(`Published! Validation: ${resp.data.validation ? 'PASS' : 'FAIL'}`);
      const downloadResp = await downloadPackage(sessionId);
      const url = window.URL.createObjectURL(new Blob([downloadResp.data]));
      setZipUrl(url);
      addLog('ZIP ready for download');
    } catch (e: any) {
      addLog('Publish failed: ' + e.message);
    }
    setLoading(false);
  };

  const allMandatory = Object.entries(sections)
    .filter(([_, cfg]) => cfg.mandatory)
    .every(([key]) => uploadedFiles[key]);

  return (
    <div className="container mt-4">
      <h1 className="fw-bold text-primary">GCC eCTD Generator</h1>
      <MetadataForm metadata={metadata} onChange={(e) => setMetadata({ ...metadata, [e.target.name]: e.target.value })} onGenerate={handleGenerate} loading={loading} />
      
      {sessionId && (
        <>
          <div className="card mb-3">
            <div className="card-header">Step 2: Upload Files</div>
            <div className="card-body">
              <UploadGrid
                sections={sections}
                sessionId={sessionId}
                country={metadata.country}
                uploadedFiles={uploadedFiles}
                onUploadSuccess={handleUploadSuccess}
                onUploadError={handleUploadError}
                productName={metadata.product_name}
                sequence={publishMetadata.sequence}
              />
            </div>
          </div>
          
          <div className="card mb-3">
            <div className="card-header">Step 3: Publish eCTD Sequence</div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-md-3">
                  <label className="form-label">Application Number</label>
                  <input
                    type="text"
                    className="form-control"
                    value={publishMetadata.app_number}
                    onChange={(e) => setPublishMetadata({ ...publishMetadata, app_number: e.target.value })}
                    placeholder="e.g. 12345 or PENDING"
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label">Sequence</label>
                  <input
                    type="text"
                    className="form-control"
                    value={publishMetadata.sequence}
                    onChange={(e) => setPublishMetadata({ ...publishMetadata, sequence: e.target.value })}
                    placeholder="0000"
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label">Related Sequence</label>
                  <input
                    type="text"
                    className="form-control"
                    value={publishMetadata.related_sequence}
                    onChange={(e) => setPublishMetadata({ ...publishMetadata, related_sequence: e.target.value })}
                    placeholder="e.g. 0000 (optional)"
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label">Procedure</label>
                  <select
                    className="form-select"
                    value={publishMetadata.procedure}
                    onChange={(e) => setPublishMetadata({ ...publishMetadata, procedure: e.target.value })}
                  >
                    <option value="gcc">GCC Procedure (gcc)</option>
                    <option value="national">National Procedure (national)</option>
                  </select>
                </div>
              </div>
              
              <div className="mt-4 text-end">
                <button className="btn btn-success btn-lg" onClick={handlePublish} disabled={!allMandatory || loading}>
                  {loading ? <span className="spinner-border spinner-border-sm" /> : 'Publish eCTD'}
                </button>
                {zipUrl && <a href={zipUrl} download={`ectd_${publishMetadata.sequence}.zip`} className="btn btn-outline-primary ms-2">Download ZIP</a>}
              </div>
            </div>
          </div>
        </>
      )}
      {logs.length > 0 && (
        <div className="card mt-4">
          <div className="card-body bg-dark text-light" style={{ maxHeight: '200px', overflowY: 'auto', fontFamily: 'monospace', fontSize: '0.8rem' }}>
            {logs.map((l, i) => <div key={i}>{l}</div>)}
          </div>
        </div>
      )}
    </div>
  );
};
export default App;