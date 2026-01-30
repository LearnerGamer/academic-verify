import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/layout/AuthLayout.jsx'
import Card from '../../components/common/Card.jsx'
import Input from '../../components/common/Input.jsx'
import Button from '../../components/common/Button.jsx'
import Alert from '../../components/common/Alert.jsx'
import { ROLES } from '../../utils/constants.js'
import { useAuth } from '../../hooks/useAuth.js'

function RolePill({ value, selected, onChange, title, desc }) {
  return (
    <button
      type="button"
      onClick={() => onChange(value)}
      className={[
        'w-full rounded-xl border p-4 text-left transition',
        selected
          ? 'border-indigo-400 bg-indigo-50 dark:border-indigo-500 dark:bg-indigo-950/40'
          : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:hover:bg-slate-900/50',
      ].join(' ')}
    >
      <div className="text-sm font-semibold text-slate-900 dark:text-white">
        {title}
      </div>
      <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
        {desc}
      </div>
    </button>
  )
}

export default function Register() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [errorMsg, setErrorMsg] = useState('')

  const roles = useMemo(
    () => [
      {
        value: ROLES.STUDENT,
        title: 'Student',
        desc: 'Upload certificates, compute GPA, and share a public profile.',
      },
      {
        value: ROLES.ADMIN,
        title: 'Admin / Institution',
        desc: 'Review and verify pending credentials with an audit trail.',
      },
      {
        value: ROLES.EMPLOYER,
        title: 'Employer',
        desc: 'Search verified candidate profiles and download resumes.',
      },
    ],
    []
  )

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      role: ROLES.STUDENT,
      fullName: '',
      university: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  })

  const role = watch('role')

  async function onSubmit(values) {
    setErrorMsg('')
    if (values.password !== values.confirmPassword) {
      setErrorMsg('Passwords do not match.')
      return
    }
    try {
      await signUp({
        email: values.email,
        password: values.password,
        role: values.role,
        fullName: values.fullName,
        university: values.university,
      })
      navigate('/app', { replace: true })
    } catch (e) {
      setErrorMsg(e?.message ?? 'Registration failed')
    }
  }

  return (
    <AuthLayout>
      <Card className="p-6">
        <div className="text-xl font-bold text-slate-900 dark:text-white">
          Create account
        </div>
        <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Choose a role. You can’t change role later in Phase 1.
        </div>

        {errorMsg ? (
          <div className="mt-4">
            <Alert tone="danger" title="Could not create account">
              {errorMsg}
            </Alert>
          </div>
        ) : null}

        <div className="mt-5 grid gap-3">
          {roles.map((r) => (
            <RolePill
              key={r.value}
              value={r.value}
              title={r.title}
              desc={r.desc}
              selected={role === r.value}
              onChange={(v) => setValue('role', v, { shouldDirty: true })}
            />
          ))}
        </div>

        <form className="mt-5 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <Input
            label="Full name"
            placeholder="Your name"
            error={errors.fullName?.message}
            {...register('fullName', { required: 'Full name is required' })}
          />
          <Input
            label="University"
            placeholder="e.g. ABC University"
            error={errors.university?.message}
            {...register('university', { required: 'University is required' })}
          />
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@domain.com"
            error={errors.email?.message}
            {...register('email', { required: 'Email is required' })}
          />
          <Input
            label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            hint="Use a strong password."
            error={errors.password?.message}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Minimum 8 characters' },
            })}
          />
          <Input
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            placeholder="Repeat password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword', { required: 'Please confirm password' })}
          />

          <Button className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Creating…' : 'Create account'}
          </Button>
        </form>

        <div className="mt-4 text-sm text-slate-600 dark:text-slate-300">
          Already have an account?{' '}
          <Link className="font-semibold text-indigo-600 dark:text-indigo-300" to="/login">
            Login
          </Link>
        </div>
      </Card>
    </AuthLayout>
  )
}

