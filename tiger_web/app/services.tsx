import React from 'react';
import ReactDOM from 'react-dom/client';
import Navbar from './components/Navbar';
import Services from './components/Services';
import Footer from './components/Footer';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <div className="min-h-screen bg-white">
      <Navbar />
      <main>
        <Services />
      </main>
      <Footer />
    </div>
  </React.StrictMode>
);