import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/globals.css';

window.onerror = function(message, source, lineno, colno, error) {
  fetch('/api/client-error', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: message ? message.toString() : '',
      source: source || '',
      lineno: lineno || 0,
      colno: colno || 0,
      stack: error && error.stack ? error.stack.toString() : null
    })
  }).catch(() => {});
};

window.onunhandledrejection = function(event) {
  fetch('/api/client-error', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: 'Unhandled Promise Rejection: ' + (event.reason ? event.reason.toString() : ''),
      stack: event.reason && event.reason.stack ? event.reason.stack.toString() : null
    })
  }).catch(() => {});
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

