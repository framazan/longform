import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { Slides } from './Slides';

const Page = window.location.pathname.replace(/\/+$/, '') === '/slides' ? Slides : App;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Page />
  </React.StrictMode>
);
