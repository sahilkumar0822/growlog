import { Box, Typography } from '@mui/material';
import { keyframes } from '@mui/system';

// Subtle float animation for text
const float = keyframes`
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
`;

interface AnimatedBackgroundProps {
    backgroundImage: string;
    tagline?: string;
    highlightTagline?: string;
    showTagline?: boolean;
}

export function AnimatedBackground({
    backgroundImage,
    tagline = "Build habits that ",
    highlightTagline = "stick",
    showTagline = true
}: AnimatedBackgroundProps) {
    return (
        <Box
            sx={{
                position: 'relative',
                width: '100%',
                height: '100%',
                overflow: 'hidden',
            }}
        >
            {/* Background Image */}
            <Box
                sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundImage: `url(${backgroundImage})`,
                    backgroundSize: 'cover',
                    backgroundPosition: "cover",
                    backgroundRepeat: 'no-repeat',
                }}
            />

            {/* Overlay gradient for better text visibility */}
            <Box
                sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.5) 100%)',
                }}
            />

            {/* Logo - Top Left */}
            <Box
                sx={{
                    position: 'absolute',
                    top: 32,
                    left: 32,
                    zIndex: 2,
                }}
            >
                <Typography
                    variant="h4"
                    sx={{
                        fontWeight: 700,
                        color: 'white',
                        textShadow: '0 2px 10px rgba(0,0,0,0.3)',
                    }}
                >
                    GrowLog
                </Typography>
            </Box>

            {/* Tagline - Center */}
            {showTagline && (
                <Box
                    sx={{
                        position: 'absolute',
                        top: '45%',
                        transform: 'translate(-50%, -50%)',
                        zIndex: 2,
                        textAlign: 'left',
                        px: 4,
                        maxWidth: '80%',
                        animation: `${float} 3s ease-in-out infinite`,
                    }}
                >
                    <Typography
                        variant="h2"
                        sx={{
                            fontWeight: 700,
                            color: 'white',
                            textShadow: '0 4px 20px rgba(0,0,0,0.5)',
                            mb: 2,
                            fontSize: { xs: '2rem', md: '3rem', lg: '3.5rem' },
                            lineHeight: 1.2,
                        }}
                    >
                        {tagline} <span style={{ color: "#B799FF" }}>{highlightTagline}</span>
                    </Typography>

                    {/* Optional subtitle */}
                    <Typography
                        variant="h6"
                        sx={{
                            color: 'rgba(255,255,255,0.9)',
                            textShadow: '0 2px 10px rgba(0,0,0,0.5)',
                            fontWeight: 400,
                            maxWidth: '600px',
                            mx: 'auto',
                        }}
                    >
                        Track your progress, prove your work, and level up your life.
                    </Typography>
                </Box>
            )}
        </Box>
    );
}