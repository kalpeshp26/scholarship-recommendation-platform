// frontend/src/components/ExplanationBadge.jsx

import React from 'react';

const ExplanationBadge = ({ featureScores, explanation }) => {
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getBarColor = (score) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
      <p className="text-sm text-gray-700 mb-2">
        <span className="font-medium">Why this matches:</span> {explanation}
      </p>
      
      <div className="space-y-2">
        {Object.entries(featureScores).map(([feature, score]) => (
          <div key={feature} className="flex items-center gap-2">
            <span className="text-xs font-medium text-gray-600 w-20 capitalize">
              {feature === 'need' ? 'Financial' : feature}
            </span>
            <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
              <div 
                className={`h-full ${getBarColor(score)} transition-all duration-300`}
                style={{ width: `${score}%` }}
              />
            </div>
            <span className={`text-xs font-semibold w-12 text-right px-2 py-0.5 rounded ${getScoreColor(score)}`}>
              {score}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExplanationBadge;