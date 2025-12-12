// src/features/auth/components/LoginForm.tsx
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Box, CircularProgress } from '@mui/material';
import { FormInput } from '../../../components/forms/FormInput';
import { useNotification } from '../../../hooks/useNotification';
import { useNavigationLoader } from '../../../hooks/useNavigationLoader';
import { PageLoader } from '../../../components/loader/PageLoader';
import { useAuth } from '../../../hooks/useAuth';

const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginForm() {
    const [isLoading, setIsLoading] = useState(false);
    const { showSuccess, showError } = useNotification();
    const { isLoading: isNavigating, navigateWithLoader } = useNavigationLoader();
    const { login } = useAuth();


    const { control, handleSubmit } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: '',
            password: '',
        },
    });

    const onSubmit = async (data: LoginFormData) => {
        setIsLoading(true);

        try {
            await login(data);

            navigateWithLoader('/dashboard', 'Taking you to dashboard...', 2000);
            showSuccess('Login successful! Welcome back.');
            // navigate('/dashboard');
        } catch (err: any) {
            showError(
                err.response?.data?.message ||
                'Login failed. Please check your credentials.'
            );
        } finally {
            setIsLoading(false);
        }
    };

    if (isNavigating) {
        return <PageLoader message="Taking you to dashboard..." />;
    }

    return (
        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <FormInput
                name="email"
                control={control}
                label="Email"
                type="email"
                placeholder="name@example.com"
                disabled={isLoading}
                startIcon="mdi:email-outline"
            />

            <FormInput
                name="password"
                control={control}
                label="Password"
                type="password"
                placeholder="Enter your password"
                disabled={isLoading}
                startIcon="mdi:password"
            />

            <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={isLoading}
                sx={{ mt: 3 }}
            >
                {isLoading ? <CircularProgress size={24} /> : 'Sign In'}
            </Button>
        </Box>
    );
}