import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { Building2, Lock } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { ErrorBanner } from '../../components/common/ErrorBanner';
import { FormInput } from '../../components/forms/FormInput';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { authService } from '../../services/authService';
import { loginFormSchema } from '../../validations/authValidation';

export function LoginPage() {
  const { user, login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await login(values);
      addToast({
        type: 'success',
        title: 'Welcome back',
        message: 'Signed in to EmployeeHub.',
      });
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setServerError(error.message || 'Unable to sign in. Please check your credentials.');
    }
  };

  useEffect(() => {
    authService.fetchCsrfToken().catch(() => {
      // Non-blocking on initial render; login still works and error banner handles offline API
    });
  }, []);

  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-100 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-900 text-white shadow-sm">
            <Building2 className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            EmployeeHub
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Deshmukh Infra Solutions LLP &mdash; HR &amp; Employee Portal
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center gap-2 text-slate-800">
            <Lock className="h-4 w-4 text-blue-900" />
            <h2 className="text-lg font-semibold">Sign in to your account</h2>
          </div>

          <div className="space-y-5">
            <ErrorBanner title="Sign in failed" message={serverError} />

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <FormInput
                id="email"
                label="Email Address"
                type="email"
                autoComplete="email"
                placeholder="name@deshmukhinfrasolutions.in"
                error={errors.email?.message}
                {...register('email')}
              />

              <FormInput
                id="password"
                label="Password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                error={errors.password?.message}
                {...register('password')}
              />

              <Button
                type="submit"
                isLoading={isSubmitting}
                className="w-full"
              >
                {isSubmitting ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          Local Development Environment &bull; Phase 1 Password Authentication
        </p>
      </div>
    </div>
  );
}
