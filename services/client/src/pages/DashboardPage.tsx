// src/pages/dashboard/DashboardPage.tsx
import { Box, Typography, Button, Container, Paper } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function DashboardPage() {
    const { user, logout } = useAuth();
    console.log(user, "<--user--");

    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Paper sx={{ p: 4 }}>
                <Typography variant="h3" gutterBottom>
                    Dashboard
                </Typography>

                <Typography variant="h6" color="text.secondary" gutterBottom>
                    Welcome, {user?.name}!
                </Typography>

                <Box sx={{ mt: 2 }}>
                    <Typography>Email: {user?.email}</Typography>
                    <Typography>Username: @{user?.username}</Typography>
                </Box>

                <Box sx={{ mt: 4 }}>
                    <Button
                        variant="outlined"
                        onClick={() => navigate('/profile')}
                        sx={{ mr: 2 }}
                    >
                        Go to Profile
                    </Button>

                    <Button
                        variant="contained"
                        color="error"
                        onClick={handleLogout}
                    >
                        Logout
                    </Button>
                </Box>
            </Paper>
        </Container>
    );
}