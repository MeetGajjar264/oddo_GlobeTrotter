import { Link } from 'react-router-dom'

function RegisterForm({ values, loading, onChange, onPhotoChange, onSubmit }) {
  return (
    <form className="auth-form register-form" onSubmit={onSubmit}>
      <p className="form-kicker">Start your story</p>
      <h2>Make room for<br /><em>more wonder.</em></h2>
      <p className="form-intro">A few details, then the world is yours to plan.</p>
      <label className="profile-photo-field">Profile photo <span className="optional">(optional)</span><span className="profile-photo-control">{values.photoUrl ? <img src={values.photoUrl} alt="Selected profile preview" /> : <span className="profile-photo-placeholder">＋</span>}<input type="file" name="photo" accept="image/png,image/jpeg,image/webp" onChange={onPhotoChange} /><span className="profile-photo-copy">{values.photoUrl ? 'Change photo' : 'Choose a photo'}</span></span></label>
      <div className="field-grid"><label>First name<input required name="firstName" value={values.firstName} onChange={onChange} placeholder="Aarav" /></label><label>Last name<input required name="lastName" value={values.lastName} onChange={onChange} placeholder="Shah" /></label><label>Email address<input required type="email" name="email" value={values.email} onChange={onChange} placeholder="you@example.com" /></label><label>Phone number<input name="phone" value={values.phone} onChange={onChange} placeholder="+91 00000 00000" /></label><label>City<input name="city" value={values.city} onChange={onChange} placeholder="Mumbai" /></label><label>Country<input name="country" value={values.country} onChange={onChange} placeholder="India" /></label></div>
      <label>Password<input required minLength="6" type="password" name="password" value={values.password} onChange={onChange} placeholder="At least 6 characters" /></label>
      <label>Confirm password<input required minLength="6" type="password" name="confirmPassword" value={values.confirmPassword} onChange={onChange} placeholder="Repeat your password" /></label>
      <label>Tell us a little about you <span className="optional">(optional)</span><textarea name="bio" value={values.bio} onChange={onChange} placeholder="The places I dream about..." rows="3" /></label>
      <button className="primary-button" disabled={loading}>{loading ? 'Creating account...' : 'Create account'} <span>→</span></button>
      <p className="switch-copy">Already have an account? <Link to="/login">Sign in</Link></p>
    </form>
  )
}

export default RegisterForm
