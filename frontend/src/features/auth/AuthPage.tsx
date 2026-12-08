import { zodResolver } from '@hookform/resolvers/zod'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Eye, EyeOff, Fingerprint, LockKeyhole, ShieldCheck, Sparkles, WalletCards } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { saveAuthSession } from './authSession'
import { useForgotPasswordMutation, useLoginMutation, useRegisterMutation } from '../../services/authApi'
import { useAppDispatch } from '../../app/hooks'
import { veltroApi } from '../../services/api'

export type AuthMode = 'login' | 'register' | 'forgot'

const fieldsSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().optional(),
  confirmPassword: z.string().optional(),
  fullName: z.string().optional(),
  phone: z.string().optional(),
})
type AuthFields = z.infer<typeof fieldsSchema>

function getApiMessage(error: unknown) {
  if (typeof error === 'object' && error !== null && 'data' in error) {
    const data = error.data
    if (typeof data === 'object' && data !== null && 'message' in data && typeof data.message === 'string') {
      return data.message
    }
  }
  return 'The Veltro API could not be reached. Check that the backend is running.'
}

export function AuthPage({ mode }: { mode: AuthMode }) {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const [showPassword, setShowPassword] = useState(false)
  const [login, loginState] = useLoginMutation()
  const [registerUser, registerState] = useRegisterMutation()
  const [requestReset, resetState] = useForgotPasswordMutation()
  const reducedMotion = useReducedMotion()
  const isBusy = loginState.isLoading || registerState.isLoading || resetState.isLoading
  const animation = reducedMotion
    ? { initial: false as const, animate: { opacity: 1 } }
    : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 } }
  const schema = fieldsSchema.superRefine((values, context) => {
    if (mode !== 'forgot') {
      const password = values.password ?? ''
      if (password.length < 8) context.addIssue({ code: 'custom', path: ['password'], message: 'Use at least 8 characters.' })
    }
    if (mode === 'register') {
      if ((values.fullName ?? '').trim().length < 3) context.addIssue({ code: 'custom', path: ['fullName'], message: 'Enter your full name.' })
      if (!/^0\d{10}$/.test(values.phone ?? '')) context.addIssue({ code: 'custom', path: ['phone'], message: 'Use an 11-digit Nigerian phone number.' })
      if ((values.password ?? '') !== (values.confirmPassword ?? '')) context.addIssue({ code: 'custom', path: ['confirmPassword'], message: 'Passwords do not match.' })
    }
  })
  const form = useForm<AuthFields>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', confirmPassword: '', fullName: '', phone: '' },
  })

  async function submit(values: AuthFields) {
    try {
      if (mode === 'login') {
        const tokens = await login({ email: values.email, password: values.password ?? '' }).unwrap()
        dispatch(veltroApi.util.resetApiState())
        saveAuthSession(tokens)
        toast.success('You’re signed in.')
        navigate('/app', { replace: true })
        return
      }
      if (mode === 'register') {
        const tokens = await registerUser({
          email: values.email,
          password: values.password ?? '',
          fullName: values.fullName?.trim() ?? '',
          phone: values.phone ?? '',
        }).unwrap()
        dispatch(veltroApi.util.resetApiState())
        saveAuthSession(tokens)
        toast.success('Your Veltro account is ready.')
        navigate('/app', { replace: true })
        return
      }
      await requestReset({ email: values.email }).unwrap()
      toast.success('If this email is registered, a reset token is available in the backend’s simulated email log.')
    } catch (error) {
      toast.error(getApiMessage(error))
    }
  }

  const title = mode === 'login' ? 'Welcome back.' : mode === 'register' ? 'Let’s get you started.' : 'Reset your password.'
  const subtitle = mode === 'login'
    ? 'Sign in to continue to your Veltro account.'
    : mode === 'register'
      ? 'Create your account and start setting up your financial space.'
      : 'Enter your account email to request a password reset.'

  return (
    <main className="auth-shell auth-public-shell">
      <section className="auth-story" aria-label="About Veltro">
        <header className="auth-topbar"><Link className="wordmark" to="/" aria-label="Veltro home"><span className="brand-mark" aria-hidden="true"><span /><span /><span /></span><span>veltro<span className="wordmark-period">.</span></span></Link><span className="demo-pill"><span className="demo-pip" /> YOUR ACCOUNT, YOUR CONTROL</span></header>
        <div className="story-copy"><div className="story-kicker"><span /> YOUR MONEY, WITH MORE INTENTION</div><h1>Your money.<br /><em>Your goals.</em><br />Your control.</h1><p>Explore a thoughtfully connected financial experience, built to help you see more clearly and plan what comes next.</p><div className="story-points"><div><span className="point-icon"><WalletCards size={18} /></span><span><strong>One clear view</strong><small>Wallet, activity and plans together.</small></span></div><div><span className="point-icon"><ShieldCheck size={18} /></span><span><strong>Controls that make sense</strong><small>Review each step before you move.</small></span></div></div></div>
        <div className="story-foot"><span>YOUR MONEY. YOUR GOALS. YOUR CONTROL.</span><span>VELTRO <i /></span></div><div className="story-decoration" aria-hidden="true"><div className="decoration-ring ring-a" /><div className="decoration-ring ring-b" /><div className="decoration-core"><Sparkles size={24} /></div></div>
      </section>

      <section className="auth-panel" aria-labelledby="auth-title">
        <div className="auth-panel-top">{mode === 'register' ? 'Already have an account?' : mode === 'forgot' ? 'Remembered your password?' : 'New to Veltro?'} <Link className="text-action" to={mode === 'register' ? '/login' : '/register'}>{mode === 'register' || mode === 'forgot' ? 'Sign in' : 'Open an account'} <ArrowRight size={14} /></Link></div>
        <motion.div className="auth-card" {...animation} transition={{ duration: 0.42, ease: 'easeOut' }} key={mode}>
          <div className="auth-mark"><span className="brand-mark" aria-hidden="true"><span /><span /><span /></span></div><div className="form-kicker">{mode === 'login' ? 'SECURE SIGN IN' : mode === 'register' ? 'ACCOUNT REGISTRATION' : 'ACCOUNT RECOVERY'}</div><h2 id="auth-title">{title}</h2><p className="form-subtitle">{subtitle}</p>
          <form className="auth-form" onSubmit={form.handleSubmit(submit)} noValidate>
            {mode === 'register' && <>
              <div className="field-group"><label htmlFor="full-name">Full name</label><Input id="full-name" autoComplete="name" placeholder="Your full name" aria-invalid={Boolean(form.formState.errors.fullName)} {...form.register('fullName')} />{form.formState.errors.fullName && <span className="field-error">{form.formState.errors.fullName.message}</span>}</div>
              <div className="field-group"><label htmlFor="phone">Phone number</label><Input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="08012345678" aria-invalid={Boolean(form.formState.errors.phone)} {...form.register('phone')} />{form.formState.errors.phone && <span className="field-error">{form.formState.errors.phone.message}</span>}</div>
            </>}
            <div className="field-group"><label htmlFor="email">Email address</label><Input id="email" type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" aria-invalid={Boolean(form.formState.errors.email)} {...form.register('email')} />{form.formState.errors.email && <span className="field-error">{form.formState.errors.email.message}</span>}</div>
            {mode !== 'forgot' && <>
              <div className="field-group"><div className="label-row"><label htmlFor="password">Password</label>{mode === 'login' && <Link className="subtle-action" to="/forgot-password">Forgot password?</Link>}</div><div className="password-wrap"><Input id="password" type={showPassword ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder="At least 8 characters" aria-invalid={Boolean(form.formState.errors.password)} {...form.register('password')} /><button type="button" className="password-toggle" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>{form.formState.errors.password && <span className="field-error">{form.formState.errors.password.message}</span>}</div>
              {mode === 'register' && <div className="field-group"><label htmlFor="confirm-password">Confirm password</label><Input id="confirm-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Enter your password again" aria-invalid={Boolean(form.formState.errors.confirmPassword)} {...form.register('confirmPassword')} />{form.formState.errors.confirmPassword && <span className="field-error">{form.formState.errors.confirmPassword.message}</span>}</div>}
            </>}
            <Button className="submit-button" size="lg" type="submit" disabled={isBusy}>{isBusy ? 'Please wait…' : mode === 'login' ? 'Sign in' : mode === 'register' ? 'Create account' : 'Request reset'} <ArrowRight size={17} /></Button>
          </form>
          <div className="form-divider"><span /> <span>SECURE ACCOUNT ACCESS</span> <span /></div>
          <div className="security-note"><LockKeyhole size={15} /><span>Your password is sent only to the configured Veltro API. Passwords and PINs are not stored in browser storage.</span></div>
        </motion.div>
        <div className="auth-footer"><span><Fingerprint size={14} /> VELTRO AUTHENTICATION</span><span>ACCOUNT SECURITY</span></div>
      </section>
    </main>
  )
}
