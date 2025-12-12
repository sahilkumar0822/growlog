// src/features/auth/components/RegisterForm.tsx
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { Button, Box, CircularProgress } from '@mui/material';
import { FormInput } from '../../../components/forms/FormInput';
import type { RegisterData } from '../types/auth.types';
import { useAuth } from '../../../hooks/useAuth';
import { useNotification } from '../../../hooks/useNotification';

// Validation schema
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

const registerSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    username: z.string().min(3, 'Username must be at least 3 characters'),
    email: z.string().email('Invalid email address'),
    password: z
        .string()
        .min(8, 'Password must be at least 8 characters long')
        .regex(
            passwordRegex,
            'Password must contain at least one lowercase letter, one uppercase letter, and one number'
        ),
    confirmPassword: z.string().min(8, 'Please confirm your password'),
}).refine(
    (data) => data.password === data.confirmPassword,
    {
        message: "Passwords don't match",
        path: ['confirmPassword'],
    }
);


type RegisterFormData = z.infer<typeof registerSchema>;

export function RegisterForm() {
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const { register } = useAuth();
    const { showSuccess, showError } = useNotification();


    const {
        control,
        handleSubmit,
    } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            name: '',
            username: '',
            email: '',
            password: '',
            confirmPassword: '',
        },
    });

    const onSubmit = async (data: RegisterFormData) => {
        setIsLoading(true);

        try {
            const { confirmPassword, ...registerData } = data;
            await register(registerData as RegisterData)

            showSuccess('Registration successful! Redirecting to login...');

            setTimeout(() => {
                navigate('/login');
            }, 1500);

        } catch (err: any) {
            showError(err.response?.data?.message ||
                'Registration failed. Please try again.')

        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>

            <FormInput
                name="name"
                control={control}
                label="Full Name"
                placeholder="name"
                disabled={isLoading}
                startIcon="mdi:account-outline"
            />

            <FormInput
                name="username"
                control={control}
                label="Username"
                placeholder="username"
                disabled={isLoading}
                startIcon="mdi:at"
            />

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
                placeholder="••••••••"
                disabled={isLoading}
                startIcon="mdi:password"
            />

            <FormInput
                name="confirmPassword"
                control={control}
                label="Confirm Password"
                type="password"
                placeholder="••••••••"
                disabled={isLoading}
                startIcon="mdi:password"
            />

            <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={isLoading}
                sx={{ mt: 3, mb: 2, borderRadius: "60px", height: "50px" }}
            >
                {isLoading ? <CircularProgress size={24} /> : 'Register'}
            </Button>
        </Box>
    );
}