// frontend/src/components/OpportunityCard.jsx

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import ExplanationBadge from './ExplanationBadge';

const getLogoMeta = (opportunity) => {
  const providerName = opportunity.provider || opportunity.organization || 'Org';
  const initial = providerName.charAt(0).toUpperCase();
  return { bg: '#4b5563', label: initial, name: providerName };
};

const OpportunityCard = ({ recommendation, onFeedback }) => {
  const { opportunity, score, featureScores, explanation } = recommendation;
  const [showExplanation, setShowExplanation] = useState(false);

  const getScoreBadgeColor = (value) => {
    if (value >= 80) return 'bg-green-100 text-green-800 border-green-300';
    if (value >= 60) return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    return 'bg-orange-100 text-orange-800 border-orange-300';
  };

  const handleSave = () => {
    onFeedback(opportunity._id, 'save');
  };

  const handleApply = () => {
    onFeedback(opportunity._id, 'apply');
    if (opportunity.link) {
      window.open(opportunity.link, '_blank');
    }
  };

  const logoMeta = getLogoMeta(opportunity);

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-5 border border-gray-200"
      style={{
        backdropFilter: 'blur(18px)',
        background:
          'radial-gradient(circle at top left, rgba(59,130,246,0.08), transparent 55%), rgba(255,255,255,0.9)',
        transformOrigin: 'center',
        transition: 'transform 0.18s ease, box-shadow 0.18s ease',
      }}
    >
      {/* Header with Score and Logo */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-1 text-xs font-medium bg-blue-50 text-blue-600 rounded">
              {opportunity.type}
            </span>
            {opportunity.remote && (
              <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded">
                Remote
              </span>
            )}
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-1">
            {opportunity.title}
          </h3>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '9999px',
                backgroundColor: logoMeta.bg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {logoMeta.label}
            </div>
            <span>{logoMeta.name}</span>
          </div>
        </div>

        {/* Match Score */}
        <div className="flex flex-col items-center ml-4">
          <div
            className={`w-16 h-16 rounded-full flex items-center justify-center ${getScoreBadgeColor(
              score,
            )} border-2`}
            style={{
              boxShadow: '0 0 0 4px rgba(37,99,235,0.08)',
            }}
          >
            <span className="text-2xl font-bold">{Math.round(score)}</span>
          </div>
          <span className="text-xs text-gray-500 mt-1">Match</span>
        </div>
      </div>

      {/* Description */}
      <p className="text-gray-700 text-sm mb-3 line-clamp-2">
        {opportunity.description}
      </p>

      {/* Details */}
      <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
        {opportunity.deadline && (
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Deadline: {new Date(opportunity.deadline).toLocaleDateString()}</span>
          </div>
        )}
        
        {opportunity.location && (
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>{opportunity.location}</span>
          </div>
        )}

        {opportunity.amount && (
          <div className="flex items-center gap-1 text-green-600 font-medium">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
            <span>₹{opportunity.amount.toLocaleString()}</span>
          </div>
        )}
      </div>

      {/* Toggle Explanation */}
      <button
        onClick={() => setShowExplanation(!showExplanation)}
        className="text-sm text-blue-600 hover:text-blue-700 font-medium mb-3 flex items-center gap-1"
      >
        {showExplanation ? '▼' : '▶'} Why this matches you
      </button>

      {showExplanation && (
        <ExplanationBadge 
          featureScores={featureScores}
          explanation={explanation}
        />
      )}

      {/* Actions */}
      <div className="flex gap-2 mt-4">
        <Link
          to={`/opportunity/${opportunity._id}`}
          className="flex-1 px-4 py-2 text-center border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
        >
          View Details
        </Link>
        <button
          onClick={handleSave}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Save
        </button>
        <button
          onClick={handleApply}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Apply
        </button>
      </div>
    </div>
  );
};

export default OpportunityCard;