import React, { useEffect, useState } from 'react';
import api from '../api/client';
import OpportunityCard from '../components/OpportunityCard.jsx';

const typeOptions = [
  { value: '', label: 'All' },
  { value: 'scholarship', label: 'Scholarships' },
  { value: 'hackathon', label: 'Hackathons' },
  { value: 'internship', label: 'Internships' },
  { value: 'competition', label: 'Competitions' },
];

const RecommendationsPage = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [domainFilter, setDomainFilter] = useState('');

  const fetchRecommendations = () => {
    setLoading(true);
    setError('');
    const params = {};
    if (typeFilter) params.type = typeFilter;
    if (domainFilter) params.domain = domainFilter;

    api
      .get('/recommendations', { params })
      .then((res) => {
        setRecommendations(res.data.data || []);
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Failed to load recommendations');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRecommendations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleApplyFilters = () => {
    fetchRecommendations();
  };

  const handleFeedback = async (opportunityId, eventType) => {
    try {
      await api.post('/feedback', { opportunityId, eventType });
    } catch {
      // ignore
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-2">Recommended Opportunities</h1>
      <p className="text-sm text-gray-700 mb-4">
        Ranked list of scholarships, hackathons, internships and competitions tailored to your
        profile. Use filters to focus on what you care about.
      </p>

      <div className="mb-4 flex flex-wrap gap-3 items-end">
        <div>
          <label className="block text-xs font-medium mb-1">Type</label>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="border rounded px-3 py-1.5 text-sm bg-white"
          >
            {typeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Domain / Keyword</label>
          <input
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
            placeholder="e.g. AI, Web, Finance"
            className="border rounded px-3 py-1.5 text-sm w-52"
          />
        </div>
        <button
          type="button"
          onClick={handleApplyFilters}
          className="px-4 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Apply filters
        </button>
      </div>

      {loading && <p>Loading recommendations...</p>}
      {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

      <div className="space-y-4">
        {!loading &&
          recommendations.map((rec) => (
            <OpportunityCard
              key={rec.opportunityId}
              recommendation={rec}
              onFeedback={handleFeedback}
            />
          ))}
        {!loading && recommendations.length === 0 && !error && (
          <p className="text-gray-600 text-sm">
            No recommendations yet. Ensure your profile is complete and try again.
          </p>
        )}
      </div>
    </div>
  );
};

export default RecommendationsPage;

