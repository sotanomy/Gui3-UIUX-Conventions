import React from 'react';
import { CodiconName, FileIconThemeId } from '../types';
import { Codicon } from './Codicon';
import { resolveSetiFileIcon } from './setiIconTheme';

export interface FileIconProps {
  fileName: string;
  isFolder?: boolean;
  isExpanded?: boolean;
  isLightTheme?: boolean;
  iconTheme?: FileIconThemeId;
  languageId?: string;
  fallbackCodicon?: CodiconName;
  size?: number;
  className?: string;
}

export const FileIcon: React.FC<FileIconProps> = ({
  fileName,
  isFolder = false,
  isExpanded = false,
  isLightTheme = false,
  iconTheme = 'vs-seti',
  languageId,
  fallbackCodicon = 'file-code',
  size = 14,
  className = '',
}) => {
  if (iconTheme === 'none') return null;
  if (isFolder) {
    if (iconTheme === 'vs-seti') return null;
    return (
      <span className={`inline-flex items-center justify-center w-[16px] h-[16px] shrink-0 opacity-85 ${className}`}>
        <Codicon name={isExpanded ? 'folder-opened' : 'folder'} size={15} />
      </span>
    );
  }
  const resolved = resolveSetiFileIcon(fileName, isLightTheme, languageId);
  const extCodicon: CodiconName = fileName.endsWith('.json')
    ? 'json'
    : fileName.endsWith('.md')
    ? 'markdown'
    : fileName.endsWith('.css')
    ? 'symbol-color'
    : fallbackCodicon;
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center w-[16px] h-[16px] shrink-0 ${className}`}
      style={{ color: iconTheme === 'vs-seti' ? resolved.color || 'currentColor' : 'currentColor' }}
    >
      <Codicon name={extCodicon} size={size} />
    </span>
  );
};
