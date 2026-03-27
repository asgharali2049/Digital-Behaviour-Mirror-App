import React from 'react';
import Head from 'next/head';
import Header from '../components/Header';
import Footer from '../components/Footer';

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, title = 'Digital Behavior Mirror' }) => {
  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Passive browser activity tracking and focus insights" />
      </Head>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 container py-8">
          {children}
        </main>
        <Footer />
      </div>
    </>
  );
};

export default Layout;
