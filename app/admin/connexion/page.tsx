import { Suspense } from 'react';
import FormulaireConnexion from '@/components/admin/FormulaireConnexion';

export const metadata = {
  title: 'Connexion',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default function PageConnexion() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <Suspense fallback={null}>
        <FormulaireConnexion />
      </Suspense>
    </div>
  );
}
