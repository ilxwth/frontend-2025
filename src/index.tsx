import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './App.js';
import store from './store.js';

const container = document.getElementById('app');
if (!container) throw new Error('Root element "#app" not found');
const root = createRoot(container);

const renderApp = () =>
  root.render(
    <React.StrictMode>
      <Provider store={store}>
        <App />
      </Provider>
    </React.StrictMode>
  );

renderApp();
