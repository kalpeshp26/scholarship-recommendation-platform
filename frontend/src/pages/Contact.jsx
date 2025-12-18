import React, { useState } from 'react';

const ContactPage = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setStatus('Please fill in all required fields.');
      return;
    }
    const emailOk = /\S+@\S+\.\S+/.test(form.email);
    if (!emailOk) {
      setStatus('Please enter a valid email address.');
      return;
    }
    setStatus('Thank you! We have received your message.');
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-6">
      <div className="bg-white rounded shadow p-6">
        <h1 className="text-xl font-semibold mb-2">Contact Us</h1>
        <p className="text-sm text-gray-600 mb-4">
          Have questions about the platform, partnerships, or support? Send us a message and we will
          get back to you.
        </p>
        {status && <p className="text-xs mb-3 text-blue-700">{status}</p>}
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
            <label className="block text-sm font-medium mb-1">Message</label>
            <textarea
              name="message"
              rows={4}
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.message}
              onChange={handleChange}
              required
            />
          </div>
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
          >
            Send message
          </button>
        </form>
      </div>
      <div className="bg-white rounded shadow p-6">
        <h2 className="text-lg font-semibold mb-2">Platform contact</h2>
        <p className="text-sm text-gray-600 mb-4">
          This AI-powered platform is designed for students and universities to explore scholarships,
          internships, and hackathons in one place.
        </p>
        <div className="space-y-2 text-sm text-gray-700">
          <p>
            <span className="font-semibold">Email:</span> support@scholarmatch.ai
          </p>
          <p>
            <span className="font-semibold">For universities:</span> partners@scholarmatch.ai
          </p>
          <p>
            <span className="font-semibold">Office hours:</span> Mon–Fri, 10:00–18:00 IST
          </p>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;


