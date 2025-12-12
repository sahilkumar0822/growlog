// src/app/router.tsx
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { GuestGuard } from '../components/guards/GuestGuard';
import { AuthGuard } from '../components/guards/AuthGuard';

// Auth Pages
import RegisterPage from '../pages/auth/RegisterPage';
import LoginPage from '../pages/auth/LoginPage';
import NotFoundPage from '../pages/NotFoundPage';
import DashboardPage from '../pages/DashboardPage';
import { AppLayout } from './AppLayout';


export const router = createBrowserRouter([
    {
        element: <AppLayout />,
        children: [
            // Root - redirect to dashboard (AuthGuard will handle if not logged in)
            {
                path: '/',
                element: <Navigate to="/dashboard" replace />,
            },

            // Auth pages - only accessible when NOT logged in
            {
                element: <GuestGuard />,
                children: [
                    {
                        path: '/login',
                        element: <LoginPage />,
                    },
                    {
                        path: '/register',
                        element: <RegisterPage />,
                    },
                ],
            },

            // Protected routes - only accessible when logged in
            {
                element: <AuthGuard />,
                children: [
                    {
                        path: '/dashboard',
                        element: <DashboardPage />,
                    },
                    // Add more protected routes here
                ],
            },

            // 404 Not Found
            {
                path: '*',
                element: <NotFoundPage />,
            },
        ]
    }

]);