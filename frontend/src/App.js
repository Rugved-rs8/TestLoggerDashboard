import React from 'react';
import FileExplorer from './components/FileExplorer';

function App() {
  return (
    <div style={{height: '100%'}}>
      <FileExplorer apiBase="/api" />
    </div>
  );
}

export default App;
