import React from 'react';

interface StatusBadgeProps {
  type: 'required' | 'optional' | 'success' | 'empty' | 'error';
  label?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ type, label }) => {
  const getStyleClass = () => {
    switch (type) {
      case 'required':
        return 'badge-required';
      case 'optional':
        return 'badge-optional';
      case 'success':
        return 'badge-success';
      case 'error':
        return 'badge-error';
      default:
        return 'badge-empty';
    }
  };

  const getLabel = () => {
    if (label) return label;
    switch (type) {
      case 'required':
        return 'Required';
      case 'optional':
        return 'Optional';
      case 'success':
        return 'Uploaded';
      case 'error':
        return 'Error';
      default:
        return 'Empty';
    }
  };

  return <span className={`status-badge ${getStyleClass()}`}>{getLabel()}</span>;
};

export default StatusBadge;
