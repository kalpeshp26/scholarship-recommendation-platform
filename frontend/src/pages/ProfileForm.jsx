import React, { useEffect, useState } from 'react';
import api from '../api/client';

const emptyProfile = {
  college: '',
  course: '',
  branch: '',
  year: '',
  cgpa: '',
  percentage10: '',
  percentage12: '',
  lastDegreePercentage: '',
  skills: '',
  interests: '',
  locationPref: '',
  financialNeed: false,
  familyIncome: '',
  incomeCertificateAvailable: false,
  category: '',
  minority: false,
  disability: false,
  region: '',
  nationality: '',
  domicileState: '',
  age: '',
  institutionType: 'other',
  university: '',
  meritType: 'merit-cum-need',
  firstGenerationLearner: false,
  orphanOrSingleParent: false,
  ruralBackground: false,
  avoidsOtherScholarships: false,
  userPhotoUrl: '',
  resumeUrl: '',
};

const ProfileFormPage = () => {
  const [form, setForm] = useState(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let mounted = true;
    api
      .get('/profile/me')
      .then((res) => {
        if (!mounted) return;
        const p = res.data;
        setForm({
          college: p.college || '',
          course: p.course || '',
          branch: p.branch || '',
          year: p.year || '',
          cgpa: p.cgpa || '',
          percentage10: p.percentage10 || '',
          percentage12: p.percentage12 || '',
          lastDegreePercentage: p.lastDegreePercentage || '',
          skills: Array.isArray(p.skills) ? p.skills.join(', ') : '',
          interests: Array.isArray(p.interests) ? p.interests.join(', ') : '',
          locationPref: p.locationPref || '',
          financialNeed: !!p.financialNeed,
          familyIncome: p.familyIncome || '',
          incomeCertificateAvailable: !!p.incomeCertificateAvailable,
          category: p.category || '',
          minority: !!p.minority,
          disability: !!p.disability,
          region: p.region || '',
          nationality: p.nationality || '',
          domicileState: p.domicileState || '',
          age: p.age || '',
          institutionType: p.institutionType || 'other',
          university: p.university || '',
          meritType: p.meritType || 'merit-cum-need',
          firstGenerationLearner: !!p.firstGenerationLearner,
          orphanOrSingleParent: !!p.orphanOrSingleParent,
          ruralBackground: !!p.ruralBackground,
          avoidsOtherScholarships: !!p.avoidsOtherScholarships,
          userPhotoUrl: p.userPhotoUrl || '',
          resumeUrl: p.resumeUrl || '',
        });
      })
      .catch(() => {
        // New user without profile is fine
      })
      .finally(() => setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const payload = {
        ...form,
        year: form.year ? Number(form.year) : undefined,
        cgpa: form.cgpa ? Number(form.cgpa) : undefined,
        percentage10: form.percentage10 ? Number(form.percentage10) : undefined,
        percentage12: form.percentage12 ? Number(form.percentage12) : undefined,
        lastDegreePercentage: form.lastDegreePercentage
          ? Number(form.lastDegreePercentage)
          : undefined,
        familyIncome: form.familyIncome ? Number(form.familyIncome) : undefined,
        age: form.age ? Number(form.age) : undefined,
        skills: form.skills
          ? form.skills.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
        interests: form.interests
          ? form.interests.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
      };
      await api.put('/profile/me', payload);
      setMessage('Profile saved successfully.');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p>Loading profile...</p>;
  }

  return (
    <div className="bg-white rounded shadow p-6">
      <h1 className="text-xl font-semibold mb-4">Your Profile</h1>
      {message && <p className="mb-3 text-sm text-blue-700">{message}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">College</label>
            <input
              name="college"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.college}
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Course</label>
            <input
              name="course"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.course}
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Branch</label>
            <input
              name="branch"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.branch}
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Year</label>
            <input
              type="number"
              name="year"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.year}
              onChange={handleChange}
              min="1"
              max="5"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">CGPA</label>
            <input
              type="number"
              step="0.01"
              name="cgpa"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.cgpa}
              onChange={handleChange}
              min="0"
              max="10"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">10th Percentage</label>
            <input
              type="number"
              step="0.1"
              name="percentage10"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.percentage10}
              onChange={handleChange}
              min="0"
              max="100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">12th Percentage</label>
            <input
              type="number"
              step="0.1"
              name="percentage12"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.percentage12}
              onChange={handleChange}
              min="0"
              max="100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Last Degree Percentage</label>
            <input
              type="number"
              step="0.1"
              name="lastDegreePercentage"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.lastDegreePercentage}
              onChange={handleChange}
              min="0"
              max="100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Location Preference</label>
            <input
              name="locationPref"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.locationPref}
              onChange={handleChange}
              placeholder="e.g. Remote, Bangalore"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Skills (comma separated)
          </label>
          <input
            name="skills"
            className="w-full border rounded px-3 py-2 text-sm"
            value={form.skills}
            onChange={handleChange}
            placeholder="e.g. React, Node.js, Python"
          />
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Annual Family Income (₹)</label>
            <input
              type="number"
              name="familyIncome"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.familyIncome}
              onChange={handleChange}
              min="0"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Category (optional)</label>
            <input
              name="category"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.category}
              onChange={handleChange}
              placeholder="e.g. General / OBC / SC / ST / EWS"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Region (city / state)</label>
            <input
              name="region"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.region}
              onChange={handleChange}
              placeholder="e.g. Mumbai, Maharashtra"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Nationality</label>
            <input
              name="nationality"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.nationality}
              onChange={handleChange}
              placeholder="e.g. Indian"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Domicile State</label>
            <input
              name="domicileState"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.domicileState}
              onChange={handleChange}
              placeholder="e.g. Maharashtra"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Age</label>
            <input
              type="number"
              name="age"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.age}
              onChange={handleChange}
              min="0"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Institution Type</label>
            <select
              name="institutionType"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.institutionType}
              onChange={handleChange}
            >
              <option value="government">Government</option>
              <option value="private">Private</option>
              <option value="autonomous">Autonomous</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">University / Institution</label>
            <input
              name="university"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.university}
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Scholarship Type Preference</label>
            <select
              name="meritType"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.meritType}
              onChange={handleChange}
            >
              <option value="merit">Merit-based</option>
              <option value="need">Need-based</option>
              <option value="merit-cum-need">Merit-cum-Need</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="flex items-center gap-2">
            <input
              id="incomeCertificateAvailable"
              type="checkbox"
              name="incomeCertificateAvailable"
              checked={form.incomeCertificateAvailable}
              onChange={handleChange}
            />
            <label htmlFor="incomeCertificateAvailable" className="text-sm">
              I have a valid income certificate
            </label>
          </div>
          <div className="flex items-center gap-2">
            <input
              id="minority"
              type="checkbox"
              name="minority"
              checked={form.minority}
              onChange={handleChange}
            />
            <label htmlFor="minority" className="text-sm">
              I belong to a minority community
            </label>
          </div>
          <div className="flex items-center gap-2">
            <input
              id="disability"
              type="checkbox"
              name="disability"
              checked={form.disability}
              onChange={handleChange}
            />
            <label htmlFor="disability" className="text-sm">
              I have a disability certificate
            </label>
          </div>
          <div className="flex items-center gap-2">
            <input
              id="firstGenerationLearner"
              type="checkbox"
              name="firstGenerationLearner"
              checked={form.firstGenerationLearner}
              onChange={handleChange}
            />
            <label htmlFor="firstGenerationLearner" className="text-sm">
              I am a first-generation college learner
            </label>
          </div>
          <div className="flex items-center gap-2">
            <input
              id="orphanOrSingleParent"
              type="checkbox"
              name="orphanOrSingleParent"
              checked={form.orphanOrSingleParent}
              onChange={handleChange}
            />
            <label htmlFor="orphanOrSingleParent" className="text-sm">
              I am an orphan / from a single-parent family
            </label>
          </div>
          <div className="flex items-center gap-2">
            <input
              id="ruralBackground"
              type="checkbox"
              name="ruralBackground"
              checked={form.ruralBackground}
              onChange={handleChange}
            />
            <label htmlFor="ruralBackground" className="text-sm">
              I come from a rural / remote background
            </label>
          </div>
          <div className="flex items-center gap-2">
            <input
              id="avoidsOtherScholarships"
              type="checkbox"
              name="avoidsOtherScholarships"
              checked={form.avoidsOtherScholarships}
              onChange={handleChange}
            />
            <label htmlFor="avoidsOtherScholarships" className="text-sm">
              I&apos;m not availing any other major scholarship
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Interests (comma separated)
          </label>
          <input
            name="interests"
            className="w-full border rounded px-3 py-2 text-sm"
            value={form.interests}
            onChange={handleChange}
            placeholder="e.g. AI, Hackathons, Finance"
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            id="financialNeed"
            type="checkbox"
            name="financialNeed"
            checked={form.financialNeed}
            onChange={handleChange}
          />
          <label htmlFor="financialNeed" className="text-sm">
            I have financial need
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Resume URL (optional)</label>
          <input
            name="resumeUrl"
            className="w-full border rounded px-3 py-2 text-sm"
            value={form.resumeUrl}
            onChange={handleChange}
            placeholder="https://..."
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Profile Photo URL (optional)</label>
          <input
            name="userPhotoUrl"
            className="w-full border rounded px-3 py-2 text-sm"
            value={form.userPhotoUrl}
            onChange={handleChange}
            placeholder="https://..."
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
        >
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
};

export default ProfileFormPage;


