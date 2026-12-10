import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/workbench.css';

const container = document.getElementById('gui3-workbench');
if (container) {
  createRoot(container).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
