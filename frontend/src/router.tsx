import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { PageLoader } from '@/components/PageLoader';
import { ProtectedRoute } from '@/components/ProtectedRoute';

const ContactListPage = lazy(() =>
  import('@/pages/ContactListPage').then((m) => ({ default: m.ContactListPage })),
);
const AddContactPage = lazy(() =>
  import('@/pages/AddContactPage').then((m) => ({ default: m.AddContactPage })),
);
const EditContactPage = lazy(() =>
  import('@/pages/EditContactPage').then((m) => ({ default: m.EditContactPage })),
);
const ContactDetailPage = lazy(() =>
  import('@/pages/ContactDetailPage').then((m) => ({ default: m.ContactDetailPage })),
);
const LoginPage = lazy(() =>
  import('@/pages/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = lazy(() =>
  import('@/pages/RegisterPage').then((m) => ({ default: m.RegisterPage })),
);

function withSuspense(element: React.ReactNode) {
  return <Suspense fallback={<PageLoader />}>{element}</Suspense>;
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: withSuspense(<ContactListPage />) },
      { path: 'login', element: withSuspense(<LoginPage />) },
      { path: 'register', element: withSuspense(<RegisterPage />) },
      {
        path: 'contacts/new',
        element: withSuspense(
          <ProtectedRoute>
            <AddContactPage />
          </ProtectedRoute>,
        ),
      },
      { path: 'contacts/:id', element: withSuspense(<ContactDetailPage />) },
      {
        path: 'contacts/:id/edit',
        element: withSuspense(
          <ProtectedRoute>
            <EditContactPage />
          </ProtectedRoute>,
        ),
      },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
