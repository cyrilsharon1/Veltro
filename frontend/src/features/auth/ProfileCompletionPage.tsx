import { useEffect, useState, type FormEvent } from 'react'
import { Camera, Check, LockKeyhole, ShieldCheck, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useProfileQuery, useSetPinMutation, useUpdateProfileMutation } from '../../services/authApi'

function fileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Could not read this image.'))
    reader.onerror = () => reject(new Error('Could not read this image.'))
    reader.readAsDataURL(file)
  })
}

function apiError(error: unknown) {
  if (typeof error === 'object' && error !== null && 'data' in error && typeof error.data === 'object' && error.data !== null && 'message' in error.data && typeof error.data.message === 'string') return error.data.message
  return 'We could not save your details. Check your connection and try again.'
}

export function ProfileCompletionPage() {
  const navigate = useNavigate()
  const { data: profile, isLoading, isError, refetch } = useProfileQuery()
  const [updateProfile, profileState] = useUpdateProfileMutation()
  const [setPin, pinState] = useSetPinMutation()
  const [image, setImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const busy = profileState.isLoading || pinState.isLoading
  useEffect(() => {
    if (profile?.profileComplete) navigate('/app', { replace: true })
  }, [navigate, profile?.profileComplete])

  async function chooseImage(file?: File) {
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Choose a JPG, PNG or WebP image.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Choose an image under 2 MB.')
      return
    }
    setImage(file)
    try { setImagePreview(await fileAsDataUrl(file)) } catch { toast.error('Could not read this image.') }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const pin = String(form.get('pin') ?? '')
    const pinConfirm = String(form.get('pinConfirm') ?? '')
    if (!profile?.hasNin && !/^\d{11}$/.test(String(form.get('nin') ?? ''))) { toast.error('Enter your 11-digit NIN.'); return }
    if (!profile?.pinSet && (!/^\d{4}$/.test(pin) || pin !== pinConfirm)) { toast.error('Enter and confirm the same 4-digit transaction PIN.'); return }
    if (!profile?.dateOfBirth && !String(form.get('dateOfBirth') ?? '')) { toast.error('Enter your date of birth.'); return }
    if (!profile?.profileImage && !image) { toast.error('Add a profile photo to continue.'); return }
    try {
      await updateProfile({
        ...(!profile?.dateOfBirth ? { dateOfBirth: String(form.get('dateOfBirth')) } : {}),
        ...(!profile?.hasNin ? { nin: String(form.get('nin')) } : {}),
        ...(imagePreview ? { profileImage: imagePreview } : {}),
      }).unwrap()
      if (!profile?.pinSet) await setPin({ pin }).unwrap()
      toast.success('Your account setup is complete.')
      navigate('/app', { replace: true })
    } catch (error) {
      toast.error(apiError(error))
    }
  }

  if (isLoading) return <main className="profile-setup-page"><div className="profile-setup-loading">Preparing your account setup…</div></main>
  if (isError || !profile) return <main className="profile-setup-page"><section className="profile-setup-card"><h1>We couldn’t load your profile.</h1><p>Reconnect to Veltro to continue setting up your account.</p><button className="profile-submit" type="button" onClick={() => void refetch()}>Try again</button></section></main>
  if (profile.profileComplete) return null

  const dateValue = profile.dateOfBirth ? new Date(profile.dateOfBirth).toISOString().slice(0, 10) : ''
  const avatar = imagePreview ?? profile.profileImage ?? ''

  return <main className="profile-setup-page">
    <header className="profile-setup-header"><span className="profile-setup-brand"><span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>veltro.</span><span className="profile-setup-secure"><LockKeyhole size={14} /> Secure account setup</span></header>
    <section className="profile-setup-card">
      <span className="profile-setup-icon"><ShieldCheck size={22} /></span>
      <span className="page-eyebrow">ONE LAST STEP</span>
      <h1>Complete your profile.</h1>
      <p>Add the details needed to secure and personalise your Veltro account. You’ll do this once before continuing.</p>
      <form className="profile-setup-form" onSubmit={submit}>
        <label className="profile-photo-picker">
          <span className="profile-photo-preview">{avatar ? <img src={avatar} alt="Profile preview" /> : <UserRound size={28} />}</span>
          <span><strong>{avatar ? 'Change profile photo' : 'Add a profile photo'}</strong><small>JPG, PNG or WebP · up to 2 MB</small></span>
          <span className="profile-photo-action"><Camera size={16} /></span>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void chooseImage(event.currentTarget.files?.[0])} />
        </label>
        <div className="profile-setup-fields">
          {!profile.dateOfBirth && <label>Date of birth<input type="date" name="dateOfBirth" max={new Date().toISOString().slice(0, 10)} required defaultValue={dateValue} autoComplete="bday" /></label>}
          {profile.dateOfBirth && <div className="profile-complete-field"><span><Check size={15} /> Date of birth</span><strong>{new Date(profile.dateOfBirth).toLocaleDateString('en-NG')}</strong></div>}
          {!profile.hasNin && <label>National Identification Number (NIN)<input type="text" name="nin" inputMode="numeric" autoComplete="off" maxLength={11} pattern="\d{11}" placeholder="Enter 11-digit NIN" required /></label>}
          {profile.hasNin && <div className="profile-complete-field"><span><Check size={15} /> NIN securely saved</span><strong>•••••••••••</strong></div>}
          {!profile.pinSet && <div className="profile-setup-pin-row"><label>4-digit transaction PIN<input type="password" name="pin" inputMode="numeric" autoComplete="new-password" maxLength={4} pattern="\d{4}" placeholder="••••" required /></label><label>Confirm PIN<input type="password" name="pinConfirm" inputMode="numeric" autoComplete="new-password" maxLength={4} pattern="\d{4}" placeholder="••••" required /></label></div>}
          {profile.pinSet && <div className="profile-complete-field"><span><Check size={15} /> Transaction PIN</span><strong>Already set</strong></div>}
        </div>
        <p className="profile-privacy-note"><LockKeyhole size={14} /> Your NIN is encrypted before storage and is never shown in full after saving. Your photo is stored on your Veltro account.</p>
        <button className="profile-submit" type="submit" disabled={busy}>{busy ? 'Securing your account…' : 'Complete setup'} <Check size={17} /></button>
      </form>
    </section>
    <p className="profile-setup-footnote">Your profile details are used to protect and personalise your account.</p>
  </main>
}
