// src/components/guards/GuestGuard.tsx
import { Navigate, Outlet } from 'react-router-dom';
import { CircularProgress, Box } from '@mui/material';
import { useAuth } from '../../hooks/useAuth';


/**
 * GuestGuard prevents authenticated users from accessing guest-only pages
 * (login, register, forgot-password, etc.)
 * 
 * If user is logged in, redirects to dashboard
 * If user is not logged in, allows access to auth pages
 */


export function GuestGuard() {
    const { user, isLoading } = useAuth();

    // Show loading state while AuthContext initializes
    if (isLoading) {
        return (
            <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                minHeight="100vh"
            >
                <CircularProgress />
            </Box>
        );
    }

    // Already authenticated - redirect to dashboard
    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    // Not authenticated - show auth pages (login/register)
    return <Outlet />;
}