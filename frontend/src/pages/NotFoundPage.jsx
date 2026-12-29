import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Compass } from 'lucide-react';
import SEOHead from '@/components/SEOHead';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <SEOHead
        title="Page not found"
        description="The page you're looking for doesn't exist."
        path="/404"
        noIndex
      />
      <div className="max-w-md w-full text-center space-y-6">
        <div className="flex justify-center">
          <div className="p-4 bg-emerald-500/10 rounded-full">
            <Compass className="h-10 w-10 text-emerald-500" />
          </div>
        </div>
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">404</h1>
          <p className="text-lg text-foreground mb-1">Page not found</p>
          <p className="text-sm text-muted-foreground">
            The page you're looking for doesn't exist or may have moved.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link to="/welcome">
            <Button variant="default" className="w-full sm:w-auto">Go to homepage</Button>
          </Link>
          <Link to="/tools">
            <Button variant="outline" className="w-full sm:w-auto">Browse calculators</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
