import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../api/client';

const empty = {
  title: '',
  type: 'scholarship',
  provider: '',
  description: '',
  tags: '',
  deadline: '',
  mode: 'online',
  stipend: '',
  link: '',
};

const AdminOpportunityForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api
      .get(`/opportunities/${id}`)
      .then((res) => {
        const o = res.data;
        setForm({
          title: o.title || '',
          type: o.type || 'scholarship',
          provider: o.provider || '',
          description: o.description || '',
          tags: Array.isArray(o.tags) ? o.tags.join(', ') : '',
          deadline: o.deadline ? o.deadline.substring(0, 10) : '',
          mode: o.mode || 'online',
          stipend: o.stipend || '',
          link: o.link || '',
        });
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const payload = {
      ...form,
      tags: form.tags
        ? form.tags.split(',').map((t) => t.trim()).filter(Boolean)
        : [],
    };
    try {
      if (id) {
        await api.put(`/opportunities/${id}`, payload);
      } else {
        await api.post('/opportunities', payload);
      }
      navigate('/admin/opportunities');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save opportunity');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <div className="bg-white rounded shadow p-6">
      <h1 className="text-xl font-semibold mb-4">
        {id ? 'Edit Opportunity' : 'Add Opportunity'}
      </h1>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input
              name="title"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Type</label>
            <select
              name="type"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.type}
              onChange={handleChange}
            >
              <option value="scholarship">Scholarship</option>
              <option value="hackathon">Hackathon</option>
              <option value="internship">Internship</option>
              <option value="competition">Competition</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Provider</label>
            <input
              name="provider"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.provider}
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Deadline</label>
            <input
              type="date"
              name="deadline"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.deadline}
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Mode</label>
            <select
              name="mode"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.mode}
              onChange={handleChange}
            >
              <option value="online">Online</option>
              <option value="onsite">Onsite</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Stipend / Amount</label>
            <input
              name="stipend"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.stipend}
              onChange={handleChange}
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">
            Tags (comma separated)
          </label>
          <input
            name="tags"
            className="w-full border rounded px-3 py-2 text-sm"
            value={form.tags}
            onChange={handleChange}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            name="description"
            rows={4}
            className="w-full border rounded px-3 py-2 text-sm"
            value={form.description}
            onChange={handleChange}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">External Link</label>
          <input
            name="link"
            className="w-full border rounded px-3 py-2 text-sm"
            value={form.link}
            onChange={handleChange}
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
      </form>
    </div>
  );
};

export default AdminOpportunityForm;


