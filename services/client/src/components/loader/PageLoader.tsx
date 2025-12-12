// src/components/common/PageLoader.tsx
import { Box, Typography } from '@mui/material';
import { keyframes } from '@mui/system';

// Bounce animation
const bounce = keyframes`
  0%, 100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(-20px) scale(1.05);
  }
`;

// Fade in animation
const fadeIn = keyframes`
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
`;

interface PageLoaderProps {
    message?: string;
}

export function PageLoader({ message = 'Loading...' }: PageLoaderProps) {
    return (
        <Box
            sx={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'background.default',
                zIndex: 9999,
                animation: `${fadeIn} 0.2s ease-in`,
            }}
        >
            {/* Cute fire character or your logo */}
            <Box
                sx={{
                    fontSize: '4rem',
                    animation: `${bounce} 0.8s ease-in-out infinite`,
                    mb: 2,
                }}
            >
                🔥
            </Box>

            <Typography
                variant="h6"
                sx={{
                    color: 'text.secondary',
                    fontWeight: 500,
                }}
            >
                {message}
            </Typography>
        </Box>
    );
}