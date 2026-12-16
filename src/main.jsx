import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { MotionConfig } from 'framer-motion';
import './i18n';
import './index.css';
import App from './App';
import AppProvider from './context/AppProvider';

ReactDOM.createRoot(document.getElementById('root')).render(
   <React.StrictMode>
      <HelmetProvider>
         <BrowserRouter>
            <MotionConfig reducedMotion="user">
               <AppProvider>
                  <App />
               </AppProvider>
            </MotionConfig>
         </BrowserRouter>
      </HelmetProvider>
   </React.StrictMode>
);
