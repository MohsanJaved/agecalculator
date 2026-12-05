import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Home, Map } from 'lucide-react';

export default function NotFoundPage() {
  useEffect(() => {
    document.title = '404 – Page Not Found | Age Calculator Today';
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 sm:py-24 text-center space-y-6">
      <p className="text-6xl sm:text-7xl font-extrabold text-blue-600 tracking-tight">
        404
      </p>
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
        Page Not Found
      </h1>
      <p className="text-slate-600 text-base leading-relaxed">
        The page you are looking for doesn&apos;t exist or has been moved. You can return to the Age Calculator homepage or browse all pages in the sitemap.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors"
        >
          <Home className="w-4 h-4" />
          Go to Home
        </Link>
        <Link
          to="/sitemap"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors"
        >
          <Map className="w-4 h-4" />
          View Sitemap
        </Link>
      </div>
    </div>
  );
}
