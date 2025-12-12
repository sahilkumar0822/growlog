
import { LoginForm } from '../../features/auth/components/LoginForm';
import { AuthLayout } from '../../features/auth/components/AuthLayout';
import authbg from "../../assets/authbg.png"



export default function LoginPage() {
    return (
        <AuthLayout
            title="Welcome Back"
            subtitle="Sign in to your account"
            accountPromptMessage="Don't have an account?"
            accountPromptLinkText="Sign Up"
            accountPromptLinkPath="/register"
            illustrationPath={authbg}
        >
            <LoginForm />
        </AuthLayout>
    );
}