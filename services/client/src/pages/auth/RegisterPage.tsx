// src/pages/auth/RegisterPage.tsx
import { AuthLayout } from '../../features/auth/components/AuthLayout';
import { RegisterForm } from '../../features/auth/components/RegisterForm';
import authbg from "../../assets/authbg.png"

export default function RegisterPage() {
    return (
        <AuthLayout
            illustrationPath={authbg}
            title="Create Account"
            subtitle="Sign up to start tracking your growth"
            accountPromptMessage="Already have an account?"
            accountPromptLinkText="Sign In"
            accountPromptLinkPath="/login"
        >
            <RegisterForm />
        </AuthLayout>
    );
}