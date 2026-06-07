import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

const NotFoundPage = () => (
  <div className="flex min-h-screen items-center justify-center px-6">
    <Card className="w-full max-w-xl p-8 text-center">
      <p className="text-xs font-extrabold uppercase tracking-[0.35em] text-brand-700 dark:text-brand-300">404</p>
      <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">Page not found</h1>
      <p className="mt-4 text-sm text-muted">
        The route you followed may be broken, or the page may have moved.
      </p>
      <div className="mt-8 flex justify-center">
        <Link to="/">
          <Button variant="primary" size="lg">
            Go back home
          </Button>
        </Link>
      </div>
    </Card>
  </div>
);

export default NotFoundPage;
