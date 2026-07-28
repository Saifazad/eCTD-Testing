import React, { useState, useMemo } from 'react';
import { SectionConfig, UploadedFileInfo } from '../types';
import { FileDropzone } from './FileDropzone';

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

interface TreeNode {
  name: string;
  path: string;
  isFolder: boolean;
  children: Record<string, TreeNode>;
  sectionKey?: string;
  config?: SectionConfig;
}

export const FolderTree: React.FC<Props> = ({
  sections,
  sessionId,
  country,
  uploadedFiles,
  onUploadSuccess,
  onUploadError,
  productName,
  sequence,
}) => {
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(new Set(['root', `root/${sequence || '0000'}`, `root/${sequence || '0000'}/m1`, `root/${sequence || '0000'}/m1/gc`]));
  const [selectedNode, setSelectedNode] = useState<TreeNode | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [replacingKeys, setReplacingKeys] = useState<Set<string>>(new Set());

  // Classic Yellow Folder SVG Icon
  const FolderIcon = () => (
    <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 20 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 16V5C18 3.9 17.1 3 16 3H9.5L7.5 1H2C0.9 1 0.01 1.9 0.01 3L0 15C0 16.1 0.9 17 2 17H16C17.1 17 18 16.1 18 16Z" fill="#FFE082" stroke="#FFA000" strokeWidth="1.5" strokeLinejoin="round"/>
    </svg>
  );

  // File Icon
  const FileIcon = () => (
    <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 16 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 0C0.9 0 0.01 0.9 0.01 2L0 18C0 19.1 0.9 20 2 20H14C15.1 20 16 19.1 16 18V6L10 0H2ZM9 7V1.5L14.5 7H9Z" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5"/>
    </svg>
  );

  // Build the tree structure matching: ProductName -> Sequence -> m1 -> gc -> SectionFolders
  const tree = useMemo(() => {
    const rootName = productName || 'ourdrug';
    const seqName = sequence || '0000';
    
    const root: TreeNode = { name: rootName, path: 'root', isFolder: true, children: {} };

    // Create nested sequence folder
    const seqPath = `root/${seqName}`;
    root.children[seqName] = {
      name: seqName,
      path: seqPath,
      isFolder: true,
      children: {}
    };

    // Create nested m1 folder
    const m1Path = `${seqPath}/m1`;
    root.children[seqName].children['m1'] = {
      name: 'm1',
      path: m1Path,
      isFolder: true,
      children: {}
    };

    // Create nested gc folder
    const gcPath = `${m1Path}/gc`;
    root.children[seqName].children['m1'].children['gc'] = {
      name: 'gc',
      path: gcPath,
      isFolder: true,
      children: {}
    };

    const gcNode = root.children[seqName].children['m1'].children['gc'];

    // Insert all section directories under gc
    Object.entries(sections).forEach(([key, config]) => {
      const parts = config.folder.split('/');
      let current = gcNode;
      let currentPath = gcPath;

      parts.forEach((part, index) => {
        currentPath = `${currentPath}/${part}`;
        if (!current.children[part]) {
          current.children[part] = {
            name: part,
            path: currentPath,
            isFolder: true,
            children: {},
          };
        }
        current = current.children[part];

        if (index === parts.length - 1) {
          current.sectionKey = key;
          current.config = config;
        }
      });
    });

    // Set initial selected node to root on build if not set
    if (!selectedNode) {
      setSelectedNode(root);
    }

    return root;
  }, [sections, productName, sequence]);

  // Compute matched paths and auto-expanded paths for search
  const { matchedPaths, autoExpandPaths, allPaths } = useMemo(() => {
    const matched = new Set<string>();
    const autoExpand = new Set<string>();
    const all = new Set<string>();
    const query = searchQuery.trim().toLowerCase();

    const traverse = (node: TreeNode): { matchesSelf: boolean; matchesDescendant: boolean } => {
      if (node.path) {
        all.add(node.path);
      }

      const matchesSelf =
        !query ||
        node.name.toLowerCase().includes(query) ||
        (node.sectionKey ? node.sectionKey.toLowerCase().includes(query) : false) ||
        (node.config ? node.config.name.toLowerCase().includes(query) : false);

      let matchesDescendant = false;
      Object.values(node.children).forEach((child) => {
        const childMatch = traverse(child);
        if (childMatch.matchesSelf || childMatch.matchesDescendant) {
          matchesDescendant = true;
        }
      });

      const keep = matchesSelf || matchesDescendant;
      if (keep && node.path) {
        matched.add(node.path);
        if (matchesDescendant) {
          autoExpand.add(node.path);
        }
      }

      return { matchesSelf, matchesDescendant };
    };

    traverse(tree);

    return { matchedPaths: matched, autoExpandPaths: autoExpand, allPaths: all };
  }, [tree, searchQuery]);

  const handleExpandAll = () => {
    setExpandedPaths(new Set(allPaths));
  };

  const handleCollapseAll = () => {
    setExpandedPaths(new Set());
  };

  const toggleExpand = (path: string) => {
    setExpandedPaths((prev) => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  };

  const toggleReplacing = (key: string) => {
    setReplacingKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const handleLocalUploadSuccess = (key: string, data: any) => {
    setReplacingKeys((prev) => {
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
    onUploadSuccess(key, data);
  };

  // Find if node or its descendants have matches
  const hasMatches = (node: TreeNode): boolean => {
    if (!searchQuery) return true;
    return matchedPaths.has(node.path);
  };

  // Render tree node recursively
  const renderNode = (node: TreeNode) => {
    if (!hasMatches(node)) return null;

    const hasChildren = Object.keys(node.children).length > 0;
    const isExpanded = searchQuery ? autoExpandPaths.has(node.path) || expandedPaths.has(node.path) : expandedPaths.has(node.path);
    const isSelected = selectedNode?.path === node.path;
    const key = node.sectionKey;
    const uploaded = key ? uploadedFiles[key] : null;

    return (
      <div className="flex flex-col text-xs font-sans text-gray-900" key={node.path}>
        {/* Node Row */}
        <div className="flex items-center gap-1.5 py-0.5 select-none">
          {/* Square Expand/Collapse Button */}
          {hasChildren ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleExpand(node.path);
              }}
              className="w-3.5 h-3.5 border border-gray-400 bg-white flex items-center justify-center text-[9px] font-bold text-gray-600 select-none hover:bg-gray-100 focus:outline-none flex-shrink-0"
            >
              {isExpanded ? '−' : '+'}
            </button>
          ) : (
            <div className="w-3.5 h-3.5 flex-shrink-0"></div>
          )}

          {/* Folder Highlightable Area */}
          <div
            className={`flex items-center gap-1.5 px-1 py-0.5 rounded cursor-pointer ${
              isSelected ? 'bg-[#0078d7] text-white font-medium' : 'text-gray-900 hover:bg-gray-100'
            }`}
            onClick={() => setSelectedNode(node)}
            onDoubleClick={() => hasChildren && toggleExpand(node.path)}
          >
            <FolderIcon />
            <span className="whitespace-nowrap">{node.name}</span>
            {key && <span className={`text-[10px] ml-1 px-1 rounded ${isSelected ? 'bg-blue-800 text-blue-100' : 'bg-gray-200 text-gray-600'}`}>{key}</span>}
            {key && uploaded && <i className={`bi bi-check-circle-fill ml-1 ${isSelected ? 'text-green-300' : 'text-emerald-500'}`}></i>}
          </div>
        </div>

        {/* Children Rendered Under Dotted Line */}
        {isExpanded && hasChildren && (
          <div className="ml-[7px] border-l border-dotted border-gray-300 pl-3.5 flex flex-col gap-0.5">
            {Object.values(node.children)
              .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
              .map((child) => renderNode(child))}
              
            {/* Show Uploaded Files as child nodes inside the tree explorer */}
            {key && uploaded && (
              <div className="flex items-center gap-1.5 py-0.5 select-none pl-5">
                <FileIcon />
                <span className="text-gray-700 truncate max-w-[200px]" title={uploaded.stored_filename}>
                  {uploaded.stored_filename}
                </span>
                <span className="text-gray-400 text-[9px]">
                  ({uploaded.checksum.slice(0, 8)})
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // Retrieve details of the selected node
  const selectedConfig = selectedNode?.config;
  const selectedKey = selectedNode?.sectionKey;
  const selectedUploaded = selectedKey ? uploadedFiles[selectedKey] : null;
  const isReplacing = selectedKey ? replacingKeys.has(selectedKey) : false;

  return (
    <div className="flex flex-col md:flex-row gap-6 bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
      {/* LEFT PANEL: Tree Explorer */}
      <div className="flex flex-col w-full md:w-1/2 border-r border-gray-200 pr-5">
        <div className="flex items-center justify-between mb-3.5">
          <span className="font-bold text-gray-700 text-sm flex items-center gap-1.5">
            <i className="bi bi-folder2 text-amber-500"></i> eCTD Submission Explorer
          </span>
          <div className="flex gap-1.5">
            <button
              onClick={handleExpandAll}
              className="text-[11px] bg-gray-50 border border-gray-300 text-gray-700 px-2 py-1 rounded hover:bg-gray-100 flex items-center gap-1"
              title="Expand all folders"
            >
              <i className="bi bi-arrows-expand"></i> Expand All
            </button>
            <button
              onClick={handleCollapseAll}
              className="text-[11px] bg-gray-50 border border-gray-300 text-gray-700 px-2 py-1 rounded hover:bg-gray-100 flex items-center gap-1"
              title="Collapse all folders"
            >
              <i className="bi bi-arrows-collapse"></i> Collapse All
            </button>
          </div>
        </div>

        {/* Search Box */}
        <div className="relative mb-3.5">
          <i className="bi bi-search absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs"></i>
          <input
            type="text"
            placeholder="Search eCTD folders..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-gray-300 rounded px-2.5 py-1.5 pl-8 text-xs text-gray-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
        </div>

        {/* Tree Explorer Container */}
        <div className="bg-gray-50 border border-gray-200 rounded p-3 overflow-y-auto max-h-[480px] min-h-[350px]">
          {renderNode(tree)}
        </div>
      </div>

      {/* RIGHT PANEL: Folder / Document Details */}
      <div className="w-full md:w-1/2 flex flex-col justify-start">
        {selectedNode ? (
          <div className="flex flex-col h-full">
            {/* Folder Header */}
            <div className="border-b border-gray-200 pb-3 mb-4">
              <div className="flex items-center gap-2 mb-1">
                <FolderIcon />
                <span className="font-bold text-gray-800 text-sm truncate">{selectedNode.name}</span>
              </div>
              <p className="text-gray-500 text-[11px] font-mono break-all bg-gray-50 border border-gray-200 rounded p-1.5 mt-2">
                Path: {productName || 'ourdrug'}/{selectedNode.path.replace('root/', '')}
              </p>
            </div>

            {/* Is it an upload section? */}
            {selectedConfig && selectedKey ? (
              <div className="flex flex-col gap-4 bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wider font-extrabold text-blue-600 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                      Section {selectedKey}
                    </span>
                    <span
                      className={`text-[9px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded border ${
                        selectedUploaded
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                          : selectedConfig.mandatory
                          ? 'bg-rose-50 border-rose-200 text-rose-600'
                          : 'bg-gray-100 border-gray-300 text-gray-500'
                      }`}
                    >
                      {selectedUploaded
                        ? 'Uploaded'
                        : selectedConfig.mandatory
                        ? 'Mandatory'
                        : 'Optional'}
                    </span>
                  </div>
                  <h4 className="font-bold text-gray-800 text-sm mt-3.5 mb-1.5">{selectedConfig.name}</h4>
                  <p className="text-gray-500 text-[11px]">
                    Supported formats: {selectedConfig.exts.join(', ')}
                  </p>
                </div>

                {/* Upload Status Card or Dropzone */}
                {(!selectedUploaded || isReplacing) ? (
                  <div className="mt-2.5">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-semibold text-gray-700">Upload File</span>
                      {isReplacing && (
                        <button
                          onClick={() => toggleReplacing(selectedKey)}
                          className="text-[10px] text-gray-500 hover:text-gray-700"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                    <FileDropzone
                      sectionKey={selectedKey}
                      country={country}
                      sessionId={sessionId}
                      onUploadSuccess={handleLocalUploadSuccess}
                      onUploadError={onUploadError}
                    />
                  </div>
                ) : (
                  <div className="bg-white border border-gray-200 rounded p-3.5 shadow-sm mt-2.5 flex items-start gap-3">
                    <div className="p-2 bg-rose-50 rounded">
                      <i className="bi bi-file-earmark-pdf-fill text-rose-600 text-lg"></i>
                    </div>
                    <div className="flex-grow min-w-0">
                      <div className="text-xs font-bold text-gray-800 truncate" title={selectedUploaded.stored_filename}>
                        {selectedUploaded.stored_filename}
                      </div>
                      <div className="text-gray-500 text-[10px] mt-1 font-mono break-all">
                        MD5: {selectedUploaded.checksum}
                      </div>
                    </div>
                    <button
                      onClick={() => toggleReplacing(selectedKey)}
                      className="bg-gray-50 hover:bg-gray-100 border border-gray-300 p-1.5 rounded text-gray-600"
                      title="Replace file"
                    >
                      <i className="bi bi-arrow-repeat"></i>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              // Selected folder is intermediate (root, seq, m1, gc)
              <div className="flex flex-col items-center justify-center py-12 px-6 border border-dashed border-gray-300 rounded-lg text-center bg-gray-50">
                <FolderIcon />
                <span className="font-bold text-gray-700 text-xs mt-3.5">eCTD Structural Folder</span>
                <p className="text-gray-400 text-[11px] mt-1 max-w-[240px]">
                  This is a structural folder in the eCTD hierarchy. Select a leaf folder (such as 10-cover, 12-form, etc.) to upload files.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-gray-50 border border-dashed border-gray-300 rounded-lg">
            <FolderIcon />
            <span className="font-bold text-gray-700 text-xs mt-3.5">No Folder Selected</span>
            <p className="text-gray-400 text-[11px] mt-1 max-w-[200px]">
              Select a folder from the explorer tree to view details or upload files.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
