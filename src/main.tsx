import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { Slides } from './Slides';

const pathname = window.location.pathname.replace(/\/+$/, '');
const hashRoute = window.location.hash.replace(/^#\/?/, '').split(/[?&]/, 1)[0];
const Page = pathname.endsWith('/slides') || hashRoute === 'slides' ? Slides : App;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Page />
  </React.StrictMode>
);
