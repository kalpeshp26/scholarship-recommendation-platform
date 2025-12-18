const axios = require('axios');

// Simple registry of external sources used by the platform
const SOURCES = [
  {
    id: 'nsp',
    name: 'National Scholarship Portal',
    type: 'scholarship',
    logoUrl: 'https://scholarships.gov.in/assets/images/logo.png',
    healthUrl: 'https://scholarships.gov.in/public/schemesList',
  },
  {
    id: 'devpost',
    name: 'Devpost',
    type: 'hackathon',
    logoUrl: 'https://d2o2utebsixu4k.cloudfront.net/assets/devpost-logo-9e0691a3f667.svg',
    healthUrl: 'https://devpost.com',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn Jobs',
    type: 'internship',
    logoUrl: 'https://static.licdn.com/scds/common/u/images/logos/favicons/v1/favicon.ico',
    healthUrl: 'https://www.linkedin.com/jobs',
  },
  {
    id: 'hackerrank',
    name: 'HackerRank Contests',
    type: 'competition',
    logoUrl: 'https://hrcdn.net/hackerrank/assets/brand/h_mark_sm-498c98a9f4.svg',
    healthUrl: 'https://www.hackerrank.com/contests',
  },
];

async function checkSourceHealth(source) {
  try {
    const res = await axios.head(source.healthUrl, { timeout: 8000 });
    const ok = res.status >= 200 && res.status < 400;
    return {
      ...source,
      status: ok ? 'active' : 'temporarily_unavailable',
      lastChecked: new Date(),
    };
  } catch {
    return {
      ...source,
      status: 'temporarily_unavailable',
      lastChecked: new Date(),
    };
  }
}

async function getAllSourceStatuses() {
  const results = await Promise.all(SOURCES.map(checkSourceHealth));
  return results;
}

module.exports = {
  getAllSourceStatuses,
  SOURCES,
};


