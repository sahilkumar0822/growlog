// src/components/layout/AuthLayout.tsx
import { Box, Container, Typography, useTheme, useMediaQuery, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { AnimatedBackground } from './AnimatedLeftLayout';
import type { ReactNode } from 'react';

interface AuthLayoutProps {
    children: ReactNode;
    title: string;
    subtitle: string;
    illustrationPath: string;
    accountPromptMessage: string;
    accountPromptLinkText: string;
    accountPromptLinkPath: string;
}

export function AuthLayout({
    children,
    title,
    subtitle,
    illustrationPath,
    accountPromptMessage,
    accountPromptLinkText,
    accountPromptLinkPath
}: AuthLayoutProps) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const navigate = useNavigate();

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                bgcolor: 'background.default',
            }}
        >
            {/* Left Side - Animated Background (Hidden on mobile) */}
            {!isMobile && (
                <Box
                    sx={{
                        flex: 1,
                        display: 'flex',
                        position: 'relative',
                    }}
                >
                    <AnimatedBackground
                        backgroundImage={illustrationPath}
                        tagline="Build habits that"
                        highlightTagline="stick."
                        showTagline={true}
                    />
                </Box>
            )}

            {/* Right Side - Form */}
            <Box
                sx={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    p: { xs: 2, sm: 4 },
                    position: 'relative',
                    bgcolor: 'background.default',
                }}
            >
                {/* Account Prompt - Desktop (Top Right) */}
                {!isMobile && (
                    <Box
                        sx={{
                            position: 'absolute',
                            top: 32,
                            right: 32,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                        }}
                    >
                        <Typography variant="body2" color="text.secondary">
                            {accountPromptMessage}
                        </Typography>
                        <Button
                            variant="outlined"
                            onClick={() => navigate(accountPromptLinkPath)}
                            sx={{
                                borderRadius: '20px',
                                textTransform: 'none',
                            }}
                        >
                            {accountPromptLinkText}
                        </Button>
                    </Box>
                )}

                <Container maxWidth="sm">
                    {/* Mobile Logo */}
                    {isMobile && (
                        <Typography
                            variant="h2"
                            sx={{
                                fontWeight: 700,
                                color: 'primary.main',
                                mb: 4,
                                textAlign: 'center',
                            }}
                        >
                            GrowLog
                        </Typography>
                    )}

                    {/* Form Container */}
                    <Box
                        sx={{
                            width: '100%',
                            maxWidth: 450,
                            mx: 'auto',
                        }}
                    >
                        {/* Title */}
                        <Typography
                            component="h1"
                            variant="h4"
                            sx={{
                                fontWeight: 600,
                                mb: 1,
                                color: 'text.primary',
                            }}
                        >
                            {title}
                        </Typography>

                        {/* Subtitle */}
                        <Typography
                            variant="body1"
                            sx={{
                                mb: 4,
                                color: 'text.secondary',
                            }}
                        >
                            {subtitle}
                        </Typography>

                        {/* Form Content */}
                        {children}

                        {/* Account Prompt - Mobile (Below Form) */}
                        {isMobile && (
                            <Box sx={{ mt: 3, textAlign: 'center' }}>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                    {accountPromptMessage}
                                </Typography>
                                <Button
                                    variant="outlined"
                                    fullWidth
                                    onClick={() => navigate(accountPromptLinkPath)}
                                    sx={{
                                        borderRadius: '20px',
                                        textTransform: 'none',
                                    }}
                                >
                                    {accountPromptLinkText}
                                </Button>
                            </Box>
                        )}
                    </Box>
                </Container>
            </Box>
        </Box>
    );
}