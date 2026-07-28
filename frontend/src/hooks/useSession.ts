import { useState, useCallback } from 'react';
import { Metadata, SessionState, UploadedFile, LogLine } from '../types';
import * as api from '../api/endpoints';

const initialSessionState: SessionState = {
  sessionId: null,
  metadata: null,
  files: [],
  expectedSections: {},
  currentStep: 1,
  isPublishing: false,
  publishSuccess: null,
  logs: [],
  zipSize: 0,
};

export const useSession = () => {
  const [state, setState] = useState<SessionState>(initialSessionState);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const initSession = useCallback(async (metadata: Metadata) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.generateSession(metadata);
      setState((prev) => ({
        ...prev,
        sessionId: data.session_id,
        metadata: data.metadata,
        expectedSections: data.expected_sections,
        currentStep: 2,
        files: [],
      }));
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to initialize session. Please check connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  const uploadSectionFile = useCallback(async (sectionId: string, file: File) => {
    if (!state.sessionId) return;
    setError(null);
    try {
      const data = await api.uploadFile(state.sessionId, sectionId, file);
      if (data.file_info) {
        setState((prev) => {
          // Remove if duplicate name already in state, then add new file
          const filtered = prev.files.filter(
            (f) => !(f.section_id === sectionId && f.filename === data.file_info.filename)
          );
          return {
            ...prev,
            files: [...filtered, data.file_info],
          };
        });
      }
    } catch (err: any) {
      console.error(err);
      const detail = err.response?.data?.detail;
      const errMsg = typeof detail === 'object' && detail.errors 
        ? detail.errors.join(' | ') 
        : detail || 'Upload failed.';
      throw new Error(errMsg);
    }
  }, [state.sessionId]);

  const deleteSectionFile = useCallback(async (sectionId: string, filename: string) => {
    if (!state.sessionId) return;
    setError(null);
    try {
      await api.deleteFile(state.sessionId, sectionId, filename);
      setState((prev) => ({
        ...prev,
        files: prev.files.filter((f) => !(f.section_id === sectionId && f.filename === filename)),
      }));
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to delete file.');
    }
  }, [state.sessionId]);

  const runPublish = useCallback(async () => {
    if (!state.sessionId) return;
    setLoading(true);
    setError(null);
    setState((prev) => ({ 
      ...prev, 
      currentStep: 3, 
      isPublishing: true, 
      publishSuccess: null,
      logs: []
    }));

    try {
      const data = await api.publishSession(state.sessionId);
      setState((prev) => ({
        ...prev,
        isPublishing: false,
        publishSuccess: data.success,
        logs: data.logs,
        zipSize: data.zip_size_bytes || 0,
      }));
    } catch (err: any) {
      console.error(err);
      setState((prev) => ({
        ...prev,
        isPublishing: false,
        publishSuccess: false,
        logs: [
          ...(prev.logs || []),
          {
            timestamp: new Date().toISOString(),
            level: 'ERROR',
            message: err.response?.data?.detail || 'Failed to complete publishing sequence.',
          } as LogLine,
        ],
      }));
    } finally {
      setLoading(false);
    }
  }, [state.sessionId]);

  const resetSession = useCallback(() => {
    setState(initialSessionState);
    setError(null);
    setLoading(false);
  }, []);

  const goToStep = useCallback((step: 1 | 2 | 3) => {
    setState((prev) => ({ ...prev, currentStep: step }));
  }, []);

  return {
    ...state,
    error,
    loading,
    initSession,
    uploadSectionFile,
    deleteSectionFile,
    runPublish,
    resetSession,
    goToStep,
  };
};
export default useSession;
