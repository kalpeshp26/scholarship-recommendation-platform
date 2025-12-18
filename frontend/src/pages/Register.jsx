import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    college: '',
    course: '',
    branch: '',
    year: '',
    cgpa: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { college, course, branch, year, cgpa, ...authPayload } = form;
      const user = await register(authPayload);

      // Immediately bootstrap a minimal profile using registration info
      try {
        await import('../api/client.js').then(({ default: api }) =>
          api.put('/profile/me', {
            college,
            course,
            branch,
            year: year ? Number(year) : undefined,
            cgpa: cgpa ? Number(cgpa) : undefined,
          }),
        );
      } catch {
        // ignore profile bootstrap errors
      }
      if (user.role === 'admin') {
        navigate('/admin/opportunities');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded shadow p-6">
      <h1 className="text-xl font-semibold mb-4">Register</h1>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Name</label>
          <input
            name="name"
            className="w-full border rounded px-3 py-2 text-sm"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            name="email"
            className="w-full border rounded px-3 py-2 text-sm"
            value={form.email}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Password</label>
          <input
            type="password"
            name="password"
            className="w-full border rounded px-3 py-2 text-sm"
            value={form.password}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Role</label>
          <select
            name="role"
            className="w-full border rounded px-3 py-2 text-sm"
            value={form.role}
            onChange={handleChange}
          >
            <option value="student">Student</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <div className="border-t border-gray-200 pt-4">
          <p className="text-sm font-semibold mb-2">Basic academic details</p>
          <p className="text-xs text-gray-600 mb-3">
            These fields help us immediately start matching you to relevant opportunities. You can
            edit and add more details later in your profile.
          </p>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">College</label>
              <input
                name="college"
                className="w-full border rounded px-3 py-2 text-sm"
                value={form.college}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Course</label>
              <input
                name="course"
                className="w-full border rounded px-3 py-2 text-sm"
                value={form.course}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Branch / Specialization</label>
              <input
                name="branch"
                className="w-full border rounded px-3 py-2 text-sm"
                value={form.branch}
                onChange={handleChange}
                required
              />
            </div>
            <div className="grid md:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Year of Study</label>
                <input
                  type="number"
                  name="year"
                  className="w-full border rounded px-3 py-2 text-sm"
                  value={form.year}
                  onChange={handleChange}
                  min="1"
                  max="5"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Current CGPA</label>
                <input
                  type="number"
                  step="0.01"
                  name="cgpa"
                  className="w-full border rounded px-3 py-2 text-sm"
                  value={form.cgpa}
                  onChange={handleChange}
                  min="0"
                  max="10"
                  required
                />
              </div>
            </div>
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 text-sm"
        >
          {loading ? 'Creating account...' : 'Register'}
        </button>
      </form>
      <p className="mt-4 text-xs text-gray-600">
        Already have an account?{' '}
        <Link to="/login" className="text-blue-600">
          Login
        </Link>
      </p>
    </div>
  );
};

export default RegisterPage;


