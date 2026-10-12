import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import useAuth from '../../hooks/useAuth';

const homeFor = (role) => (role === 'admin' ? '/admin' : role === 'organizer' ? '/organizer' : '/');

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    department: '',
    year: 'FY',
    role: 'student',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={homeFor(user.role)} replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Checks done in the browser before calling the server
    if (form.password.length < 8) return setError('Password must be at least 8 characters');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');

    setLoading(true);
    try {
      // confirmPassword is only for checking, so we don't send it
      const { confirmPassword, ...data } = form;
      const created = await register(data);
      navigate(homeFor(created.role));
    } catch (err) {
      setError(err.response?.data?.message || 'Cannot reach the server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto flex max-w-md flex-col px-4 py-12">
      <h1 className="text-3xl font-bold">Create your account</h1>
      <p className="mt-1 text-gray-600">Join EventSphere to discover and register for events.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium">Full name</label>
          <input name="name" value={form.name} onChange={handleChange} required className={inputClass} />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Email</label>
          <input type="email" name="email" value={form.email} onChange={handleChange} required className={inputClass} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium">Department</label>
            <input name="department" value={form.department} onChange={handleChange} className={inputClass} placeholder="e.g. AI & DS" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Year</label>
            <select name="year" value={form.year} onChange={handleChange} className={inputClass}>
              <option>FY</option>
              <option>SY</option>
              <option>TY</option>
              <option>Final Year</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">I am a</label>
          <select name="role" value={form.role} onChange={handleChange} className={inputClass}>
            <option value="student">Student</option>
            <option value="organizer">Organizer (club or faculty)</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Password</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              className={`${inputClass} pr-10`}
              placeholder="At least 8 characters"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Show or hide password"
              className="absolute right-3 top-2.5 text-gray-500"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Confirm password</label>
          <input
            type={showPassword ? 'text' : 'password'}
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
            required
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-accent py-2.5 font-medium text-white disabled:opacity-60"
        >
          <UserPlus size={18} />
          {loading ? 'Creating account...' : 'Sign up'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-primary">
          Log in
        </Link>
      </p>
    </section>
  );
}