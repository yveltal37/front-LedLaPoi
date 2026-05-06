import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { BleProvider } from './context/BleContext';
import './index.css';
import { BrowserRouter } from 'react-router-dom';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <AuthProvider>
      <BleProvider>
      <App />
      </BleProvider>
    </AuthProvider>
  </BrowserRouter>
);