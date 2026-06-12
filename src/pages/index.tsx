import type { NextPage } from 'next';
import dynamic from 'next/dynamic';
import { useEffect } from 'react';

const BuilderLayout = dynamic(() => import('@/components/layout/BuilderLayout'), { ssr: false });

const ResumeBuilderPage: NextPage = () => {
  useEffect(() => {
    document.body.classList.add('page-builder');
    document.body.classList.remove('page-parser');
    return () => { document.body.classList.remove('page-builder'); };
  }, []);

  return <BuilderLayout />;
};

export default ResumeBuilderPage;
