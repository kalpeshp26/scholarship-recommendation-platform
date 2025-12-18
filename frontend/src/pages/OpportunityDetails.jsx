import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/client';

const OpportunityDetailsPage = () => {
  const { id } = useParams();
  const [opportunity, setOpportunity] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api
      .get(`/opportunities/${id}`)
      .then((res) => {
        if (!mounted) return;
        setOpportunity(res.data);
      })
      .finally(() => setLoading(false));

    // log view feedback
    api.post('/feedback', { opportunityId: id, eventType: 'view' }).catch(() => {});

    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) {
    return <p>Loading opportunity...</p>;
  }

  if (!opportunity) {
    return <p>Opportunity not found.</p>;
  }

  return (
    <div className="bg-white rounded shadow p-6">
      <h1 className="text-2xl font-semibold mb-1">{opportunity.title}</h1>
      <p className="text-sm text-gray-600 mb-2">
        {opportunity.type} · {opportunity.provider || opportunity.organization}
      </p>
      {opportunity.deadline && (
        <p className="text-sm text-gray-700 mb-2">
          Deadline: {new Date(opportunity.deadline).toLocaleDateString()}
        </p>
      )}
      <p className="text-gray-800 mb-4 whitespace-pre-line">
        {opportunity.description || 'No description available.'}
      </p>
      {opportunity.link && (
        <a
          href={opportunity.link}
          target="_blank"
          rel="noreferrer"
          className="inline-block bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
        >
          View / Apply
        </a>
      )}
    </div>
  );
};

export default OpportunityDetailsPage;


