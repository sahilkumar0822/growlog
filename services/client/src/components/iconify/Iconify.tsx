// src/components/common/Iconify.tsx
import { forwardRef } from 'react';
import { Icon } from '@iconify/react';
import { Box, } from '@mui/material';
import type { SxProps, Theme } from "@mui/material"

interface IconifyProps {
    icon: string;
    width?: number | string;
    height?: number | string;
    sx?: SxProps<Theme>;
    [key: string]: any;
}

const Iconify = forwardRef<HTMLDivElement, IconifyProps>(
    ({ icon, width = 20, height, sx, ...other }, ref) => (
        <Box
            ref={ref}
            component={Icon}
            icon={icon}
            sx={{
                width,
                height: height || width,
                display: 'inline-flex',
                ...sx,
            }}
            {...(other as any)}
        />
    )
);

Iconify.displayName = 'Iconify';

export default Iconify;