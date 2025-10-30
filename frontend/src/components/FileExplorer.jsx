import React, { useEffect, useState, useRef } from 'react';
import './FileExplorer.css';

export default function FileExplorer({ apiBase = '/api' }) {
  const [currentPath, setCurrentPath] = useState('/');
  const [items, setItems] = useState([]);
  const [view, setView] = useState('grid'); //grid or list
  const [loading, setLoading] = useState(false);
  const [fileContent, setFileContent] = useState(null);
  const [fileModalOpen, setFileModalOpen] = useState(false);
  const [error, setError] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);
  const explorerRef = useRef();

  useEffect(() => {
    fetchList(currentPath);
    const onClick = () => setContextMenu(null);
    window.addEventListener('click', onClick);
    return () => window.removeEventListener('click', onClick);
  }, [currentPath]);

  async function fetchList(path) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${apiBase}/list?path=${encodeURIComponent(path)}`);
      if (!res.ok) throw new Error(`Failed to list: ${res.status}`);
      const data = await res.json();
      data.sort((a, b) => (a.isFolder === b.isFolder ? a.name.localeCompare(b.name) : (a.isFolder ? -1 : 1)));
      setItems(data);
    } catch (err) {
      setError(err.message);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  function goUp() {
    if (currentPath === '/' || currentPath === '') return;
    const parts = currentPath.split('/').filter(Boolean);
    parts.pop();
    const newPath = '/' + parts.join('/');
    setCurrentPath(newPath === '/' ? '/' : newPath);
  }

  function openFolder(item) {
    setCurrentPath(item.path);
  }

  async function openFile(item) {
    try {
      const res = await fetch(`${apiBase}/file?path=${encodeURIComponent(item.path)}`);
      if (!res.ok) throw new Error('Failed to load file');
      const text = await res.text();
      setFileContent({ name: item.name, content: text, path: item.path });
      setFileModalOpen(true);
    } catch (err) {
      setError(err.message);
    }
  }

  async function downloadItem(item) {
    try {
      const url = `${apiBase}/download?path=${encodeURIComponent(item.path)}`;
      const resp = await fetch(url, {
        method: 'GET',
        credentials: 'same-origin'
      });

      if (!resp.ok) {
        let text = '';
        try { text = await resp.text(); } catch (e) { /* ignore */ }
        throw new Error(`Download failed: ${resp.status} ${resp.statusText} ${text ? '\\n' + text.slice(0,200) : ''}`);
      }

      const blob = await resp.blob();

      const cd = resp.headers.get('Content-Disposition') || '';
      let filename = item.name;
      if (item.isFolder && !filename.endsWith('.zip')) filename = filename + '.zip';

      const fileNameMatch = cd.match(/filename\\*?=(?:UTF-8''?)?["']?([^;"']+)["']?/i);
      if (fileNameMatch && fileNameMatch[1]) {
        try {
          filename = decodeURIComponent(fileNameMatch[1]);
        } catch (e) {
          filename = fileNameMatch[1];
        }
      }

      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = blobUrl;
      a.download = filename || (item.isFolder ? `${item.name || 'download'}.zip` : (item.name || 'download'));
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        window.URL.revokeObjectURL(blobUrl);
        a.remove();
      }, 1000);
    } catch (err) {
      console.error('Download failed', err);
      setError(err.message || 'Download failed');
    }
  }


  function onContextMenu(e, item) {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, item });
  }

  function breadcrumbParts() {
    if (!currentPath || currentPath === '/') return [{ name: '/', path: '/' }];
    const parts = currentPath.split('/').filter(Boolean);
    const crumbs = [{ name: '/', path: '/' }];
    let acc = '';
    for (const p of parts) {
      acc = acc + '/' + p;
      crumbs.push({ name: p, path: acc });
    }
    return crumbs;
  }

  return (
    <div ref={explorerRef} className="fe-container">
      <div className="fe-topbar">
        <div className="fe-path-and-controls">
          <button onClick={() => setCurrentPath('/')} title="Home" className="fe-icon-button">🏠</button>
          <div className="fe-breadcrumbs">
            {breadcrumbParts().map((c, idx) => (
              <span key={c.path} className="fe-crumb" onClick={() => setCurrentPath(c.path)}>{c.name}{idx < breadcrumbParts().length-1 ? ' / ' : ''}</span>
            ))}
          </div>
        </div>
        <div className="fe-actions">
          <button
            onClick={() => setView(prev => prev === 'grid' ? 'list' : 'grid')}
            className="fe-icon-button"
            title="Toggle view"
            aria-label="Toggle view"
          >
            {view === 'grid' ? '📋' : '🔳'}
          </button>
        </div>
      </div>

      <div className="fe-main">
        <div className="fe-content" style={{ width: '100%' }}>
          {loading && <div className="fe-loading">Loading...</div>}
          {error && <div className="fe-error">{error}</div>}

          {!loading && items.length === 0 && <div className="fe-empty">This folder is empty.</div>}

          <div className={view === 'grid' ? 'fe-grid-view' : 'fe-list-view'}>
            {items.map(item => (
              <div key={item.path}
                   onDoubleClick={() => item.isFolder ? openFolder(item) : openFile(item)}
                   onContextMenu={(e)=>onContextMenu(e, item)}
                   className={view === 'grid' ? 'fe-grid-item' : 'fe-list-item'}>
                <div className="fe-item-icon">{item.isFolder ? '📁' : '📄'}</div>
                <div className="fe-item-meta">
                  <div className="fe-item-name">{item.name}</div>
                  <div className="fe-item-sub">{item.isFolder ? 'Folder' : `${item.size} bytes`}</div>
                </div>
                <div className="fe-item-actions">
                  <button onClick={(e)=>{ e.stopPropagation(); downloadItem(item); }} className="fe-small-button">⬇️</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {contextMenu && (
        <div className="fe-context-menu" style={{ left: contextMenu.x, top: contextMenu.y }}>
          <div className="fe-context-row" onClick={()=>{ downloadItem(contextMenu.item); setContextMenu(null); }}>Download</div>
          <div className="fe-context-row" onClick={()=>{ if(contextMenu.item.isFolder) setCurrentPath(contextMenu.item.path); else openFile(contextMenu.item); setContextMenu(null); }}>Open</div>
        </div>
      )}

      {fileModalOpen && fileContent && (
        <div className="fe-modal-overlay" onClick={()=>setFileModalOpen(false)}>
          <div className="fe-modal" onClick={(e)=>e.stopPropagation()}>
            <div className="fe-modal-header">
              <strong>{fileContent.name}</strong>
              <button onClick={()=>setFileModalOpen(false)} className="fe-icon-button">✖️</button>
            </div>
            <pre className="fe-modal-body">{fileContent.content}</pre>
            <div className="fe-modal-footer">
              <button onClick={()=>downloadItem({ ...fileContent, isFolder:false })}>Download</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}


