// src/components/guards/AuthGuard.tsx
import { Outlet } from 'react-router-dom';
import { CircularProgress, Box } from '@mui/material';
import { useAuth } from '../../hooks/useAuth';

export function AuthGuard() {
    const { user, isLoading } = useAuth();

    // Show loading state while checking auth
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

    // User is authenticated, render protected content
    // Pass user to children via Outlet context
    return <Outlet context={{ user }} />;
}