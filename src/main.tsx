
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from './redux/store';

const rootElement = document.getElementById('root');

if (rootElement) {
  try {
    const root = ReactDOM.createRoot(rootElement);
    root.render(
      <React.StrictMode>
        <Provider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            <App />
          </PersistGate>
        </Provider>
      </React.StrictMode>
    );
  } catch (e) {
    console.error("Error during App mount:", e);
    rootElement.innerHTML = '<div style="color:red; padding:20px;">Critical Error: Failed to mount application. Check console.</div>';
  }
} else {
  console.error('Failed to find the root element');
  document.body.innerHTML += '<div style="color:red; padding:20px;">Critical Error: Root element not found.</div>';
}
