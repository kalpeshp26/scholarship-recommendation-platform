import React, { useState } from 'react';
import api from '../api/client';

const FeedbackPage = () => {
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState('ui');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) {
      setStatus('Please enter your feedback.');
      return;
    }
    setSubmitting(true);
    setStatus('');
    try {
      await api.post('/app-feedback', {
        rating,
        category,
        message: message.trim(),
      });
      setMessage('');
      setRating(5);
      setCategory('ui');
      setStatus('Thank you! Your feedback has been recorded.');
    } catch (err) {
      setStatus(err.response?.data?.message || 'Failed to submit feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded shadow p-6 max-w-xl mx-auto">
      <h1 className="text-xl font-semibold mb-2">Share Your Feedback</h1>
      <p className="text-sm text-gray-600 mb-4">
        Help us improve the experience. This feedback is about the platform UI, recommendations and
        data quality, not individual scholarships.
      </p>
      {status && <p className="text-xs mb-3 text-blue-700">{status}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Overall rating</label>
          <input
            type="range"
            min="1"
            max="5"
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="w-full"
          />
          <p className="text-xs text-gray-500 mt-1">Rating: {rating} / 5</p>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Category (optional)</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
          >
            <option value="ui">UI / Design</option>
            <option value="recommendations">Recommendations</option>
            <option value="data">Data accuracy</option>
            <option value="bug">Bug / issue</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Feedback</label>
          <textarea
            rows={4}
            className="w-full border rounded px-3 py-2 text-sm"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell us what worked well and what we should improve..."
            required
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
        >
          {submitting ? 'Submitting...' : 'Submit feedback'}
        </button>
      </form>
    </div>
  );
};

export default FeedbackPage;


