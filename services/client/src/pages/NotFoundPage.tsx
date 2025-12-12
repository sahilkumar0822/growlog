// src/pages/NotFoundPage.tsx
import { Box, Typography, Button, Container } from '@mui/material';
import { useNavigate } from 'react-router-dom';

export default function NotFoundPage() {
    const navigate = useNavigate();

    return (
        <Container>
            <Box
                sx={{
                    minHeight: '100vh',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                }}
            >
                <Typography variant="h1" sx={{ fontSize: '6rem', fontWeight: 'bold' }}>
                    404
                </Typography>
                <Typography variant="h5" gutterBottom>
                    Page Not Found
                </Typography>
                <Typography color="text.secondary" sx={{ mb: 3 }}>
                    The page you're looking for doesn't exist.
                </Typography>
                <Button variant="contained" onClick={() => navigate('/')}>
                    Go Home
                </Button>
            </Box>
        </Container>
    );
}