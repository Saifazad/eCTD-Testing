import React, { useEffect, useRef } from 'react';
import { LogLine } from '../../types';
import { Terminal, Copy, Check } from 'lucide-react';

interface LogViewerProps {
  logs: LogLine[];
  isPublishing: boolean;
}

export const LogViewer: React.FC<LogViewerProps> = ({ logs, isPublishing }) => {
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = React.useState(false);

  // Auto-scroll to bottom of logs
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const copyToClipboard = () => {
    const text = logs
      .map((log) => `[${log.timestamp}] [${log.level}] ${log.message}`)
      .join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="terminal-container">
      <div className="terminal-header">
        <div className="terminal-title">
          <Terminal size={16} className="text-neon-cyan" />
          <span>eCTD Validation & Compiler Logs</span>
        </div>
        <div className="terminal-actions">
          <div className="terminal-dots">
            <span className="dot dot-red"></span>
            <span className="dot dot-yellow"></span>
            <span className="dot dot-green"></span>
          </div>
          {logs.length > 0 && (
            <button 
              onClick={copyToClipboard} 
              className="terminal-btn-copy" 
              title="Copy terminal logs"
            >
              {copied ? <Check size={14} className="text-emerald" /> : <Copy size={14} />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          )}
        </div>
      </div>
      <div className="terminal-body">
        {logs.length === 0 ? (
          <div className="terminal-placeholder">
            {isPublishing ? (
              <div className="terminal-loader">
                <div className="spinner-border text-cyan"></div>
                <span>Validating document configurations and calculating leaf MD5 checksums...</span>
              </div>
            ) : (
              <span>Terminal idle. Click "Publish Package" to run validation engine.</span>
            )}
          </div>
        ) : (
          <div className="terminal-log-list">
            {logs.map((log, index) => {
              let levelColor = 'log-info';
              if (log.level === 'WARNING') levelColor = 'log-warn';
              if (log.level === 'ERROR') levelColor = 'log-error';
              
              return (
                <div key={index} className="log-line">
                  <span className="log-time">[{log.timestamp}]</span>
                  <span className={`log-level ${levelColor}`}>[{log.level}]</span>
                  <span className="log-message">{log.message}</span>
                </div>
              );
            })}
            {isPublishing && (
              <div className="terminal-loader-inline">
                <div className="dot-pulse"></div>
                <span>Compiling ZIP archive package...</span>
              </div>
            )}
            <div ref={terminalEndRef} />
          </div>
        )}
      </div>
    </div>
  );
};

export default LogViewer;
