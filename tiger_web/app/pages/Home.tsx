import React from 'react';
import Hero from '../components/Hero';
import Features from '../components/Features';
import Solutions from '../components/Solutions';
import Services from '../components/Services';
import About from '../components/About';
import Contact from '../components/Contact';

const Home: React.FC = () => {
  return (
    <>
      <Hero />
      <Features />
      <Solutions />
      <Services />
      <About />
      <Contact />
    </>
  );
};

export default Home;

