import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Use the workspace-local frontend App component
// Use the UX from FlightmanagerPro-main1 (full migrated UI)
// Use the copied UX inside this project (1:1)
import App from './app/App';
import './styles/index.css';
import { installApiGatewayProxy } from './app/utils/installApiGatewayProxy';

installApiGatewayProxy();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
