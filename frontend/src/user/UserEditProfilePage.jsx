import React, { useEffect, useState } from 'react'
import { userEditProfilePageStyles as s } from '../assets/dummyStyles'
import { studentSemesters, StudentYears } from '../data/libraryData'
import { useAuth } from '../shared/AuthContext'
import { CheckCircle2, Pencil, Save, X } from 'lucide-react'

const getProfileForm = (user) => ({
  name: user?.name ?? '',
  email: user?.email ?? '',
  phone: user?.phone ?? '',
  department: user?.department ?? '',
  stream: user?.stream ?? '',
  semester: user?.semester ?? '',
  academicYear: user?.academicYear ?? '',
  rollNumber: user?.rollNumber ?? '',
})

function UserEditProfilePage() {
  const { currentUser, updateProfile } = useAuth()
  const [form, setForm] = useState(() => getProfileForm(currentUser))
  const [toast, setToast] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(''), 2400)
    return () => clearTimeout(timer)
  }, [toast])

  const handleChange = (event) => {
    const { name, value } = event.target
    setError('')
    if (name === 'phone') {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 10)
      setForm((current) => ({ ...current, [name]: digitsOnly }))
    } else {
      setForm((current) => ({ ...current, [name]: value }))
    }
  }

  const handleCancel = () => {
    setForm(getProfileForm(currentUser))
    setError('')
    setIsEditing(false)
  }

  const handleStartEditing = () => {
    setForm(getProfileForm(currentUser))
    setIsEditing(true)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    if (form.phone.trim().length !== 10) {
      setError('Mobile number must be exactly 10 digits.')
      return
    }

    setLoading(true)
    try {
      const result = await updateProfile(form)
      if (result.ok) {
        setToast('Profile updated successfully.')
        setIsEditing(false)
      } else {
        setError(result.error || 'Profile update failed. Please try again.')
      }
    } catch {
      setError('An unexpected connection error occurred.')
    } finally {
      setLoading(false)
    }
  }

  const renderInput = (name, label, type = 'text') => (
    <label className={s.label}>
      <span className={s.labelSpan}>{label}</span>
      <input
        name={name}
        type={type}
        value={form[name]}
        onChange={handleChange}
        disabled={!isEditing || loading || name === 'email'}
        className={!isEditing || name === 'email' ? s.inputDisabled : s.input}
      />
      {name === 'email' && (
        <span className={s.helperText}>Student email addresses cannot be changed.</span>
      )}
    </label>
  )

  return (
    <div className={s.pageContainer}>
      {toast && (
        <div className={s.toastWrapper} role="status">
          <div className={s.toastContent}>
            <CheckCircle2 size={18} />
            {toast}
          </div>
        </div>
      )}
      <section className={s.mainSection}>
        <div className={s.headerFlex}>
          <div>
            <h1 className={s.title}>Edit Profile</h1>
            <p className={s.subtitle}>
              Update your student details and save the latest profile information.
            </p>
          </div>
          {!isEditing && (
            <button
              type="button"
              onClick={handleStartEditing}
              className={s.saveButton}
            >
              <Pencil size={16} />
              Edit profile
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className={s.formContainer}>
          {renderInput('name', 'Full name')}
          {renderInput('email', 'Email address', 'email')}
          {renderInput('phone', 'Mobile number', 'tel')}
          {renderInput('department', 'Department')}
          {renderInput('stream', 'Stream')}

          <label className={s.label}>
            <span className={s.labelSpan}>Semester</span>
            <select
              name="semester"
              value={form.semester}
              onChange={handleChange}
              disabled={!isEditing || loading}
              className={!isEditing || loading ? s.inputDisabled : s.select}
            >
              {studentSemesters.map((semester) => (
                <option key={semester} value={semester}>
                  {semester}
                </option>
              ))}
            </select>
          </label>

          <label className={s.label}>
            <span className={s.labelSpan}>Academic year</span>
            <select
              name="academicYear"
              value={form.academicYear}
              onChange={handleChange}
              disabled={!isEditing || loading}
              className={!isEditing || loading ? s.inputDisabled : s.select}
            >
              {StudentYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </label>

          {renderInput('rollNumber', 'Roll number')}

          {error && (
            <div className={s.errorMessage} role="alert">
              {error}
            </div>
          )}

          {isEditing && (
            <div className={s.buttonGroup}>
              <button type="submit" disabled={loading} className={s.saveButton}>
                <Save size={16} />
                {loading ? 'Saving...' : 'Save changes'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                disabled={loading}
                className={s.cancelButton}
              >
                <X size={16} />
                Cancel
              </button>
            </div>
          )}
        </form>
      </section>
    </div>
  )
}

export default UserEditProfilePage
