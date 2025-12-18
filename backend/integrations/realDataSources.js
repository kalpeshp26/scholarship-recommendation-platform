 
// backend/src/integrations/realDataSources.js
/**
 * Real-world data sources for opportunities
 * These are actual APIs and websites we can scrape
 */

const axios = require('axios');
const cheerio = require('cheerio');

// Use a browser-like User-Agent for all requests to reduce blocking
const http = axios.create({
  headers: {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
  },
  timeout: 15000,
});

// ============================================
// 1. SCHOLARSHIPS - Real Sources
// ============================================

/**
 * Government of India Scholarships
 * Source: National Scholarship Portal (NSP)
 */
async function fetchNSPScholarships() {
  // NSP has a public API
  const url = 'https://scholarships.gov.in/public/schemesList';
  try {
    const response = await http.get(url);
    // Parse and normalize
    return response.data.map(scheme => ({
      title: scheme.schemeName,
      type: 'scholarship',
      organization: scheme.ministry || 'Government of India',
      description: scheme.objective,
      amount: scheme.amount,
      eligibleYears: [1, 2, 3, 4],
      minCGPA: 6.0,
      domain: scheme.category,
      deadline: scheme.lastDate,
      link: `https://scholarships.gov.in/public/schemeDetails/${scheme.schemeId}`,
      source: 'NSP India',
      active: true
    }));
  } catch (error) {
    console.error('Error fetching NSP scholarships:', error.message);
    return [];
  }
}

/**
 * Buddy4Study Scholarships
 * One of India's largest scholarship platforms
 */
async function fetchBuddy4StudyScholarships() {
  const url = 'https://www.buddy4study.com/scholarships';
  try {
    const response = await http.get(url);
    const $ = cheerio.load(response.data);
    
    const scholarships = [];
    $('.scholarship-card').each((i, elem) => {
      scholarships.push({
        title: $(elem).find('.title').text().trim(),
        type: 'scholarship',
        organization: $(elem).find('.provider').text().trim(),
        description: $(elem).find('.description').text().trim(),
        amount: parseAmount($(elem).find('.amount').text()),
        deadline: $(elem).find('.deadline').text().trim(),
        link: 'https://www.buddy4study.com' + $(elem).find('a').attr('href'),
        source: 'Buddy4Study',
        active: true
      });
    });
    
    return scholarships;
  } catch (error) {
    console.error('Error fetching Buddy4Study:', error.message);
    return [];
  }
}

// ============================================
// 2. HACKATHONS - Real Sources (Devpost + verified)
// ============================================

/**
 * Devpost - global hackathon platform
 * Uses public listing JSON
 */
async function fetchDevpostHackathons() {
  const url = 'https://devpost.com/api/hackathons?status=open';
  try {
    const response = await http.get(url);
    const list = response.data?.hackathons || response.data || [];

    return list.map((hack) => ({
      title: hack.title || hack.name,
      type: 'hackathon',
      organization: hack.organization || 'Devpost',
      description: hack.blurb || hack.description || 'Hackathon hosted on Devpost',
      requiredSkills: [],
      domain: hack.themes?.[0] || 'General',
      deadline: hack.submission_period_dates?.end_date || hack.submission_deadline,
      startDate: hack.submission_period_dates?.start_date,
      endDate: hack.submission_period_dates?.end_date,
      location: hack.location || 'Online',
      remote: true,
      prizePool: hack.prize_amount,
      link: hack.url || `https://devpost.com${hack.public_url || ''}`,
      source: 'Devpost',
      active: true,
    }));
  } catch (error) {
    console.error('Error fetching Devpost:', error.message);
    return [];
  }
}

// ============================================
// 3. INTERNSHIPS - Real Sources
// ============================================

/**
 * Internshala API
 */
async function fetchInternshalaInternships() {
  // Internshala has a partner API - you'll need to apply for access
  // For demo, showing structure
  const url = 'https://internshala.com/api/internships';
  try {
    const response = await http.get(url);
    
    return response.data.internships.map(intern => ({
      title: intern.profile,
      type: 'internship',
      organization: intern.company_name,
      description: intern.about_company,
      requiredSkills: intern.skills?.split(',') || [],
      location: intern.location,
      remote: intern.work_from_home,
      stipend: intern.stipend?.amount > 0,
      amount: intern.stipend?.amount,
      duration: intern.duration,
      deadline: intern.application_deadline,
      eligibleYears: [3, 4], // Usually final years
      link: `https://internshala.com/internship/detail/${intern.id}`,
      source: 'Internshala',
      active: true
    }));
  } catch (error) {
    console.error('Error fetching Internshala:', error.message);
    return [];
  }
}

/**
 * LinkedIn Jobs API (Internships)
 */
async function fetchLinkedInInternships() {
  // Using LinkedIn's public search
  const searchUrl = 'https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search';
  try {
    const response = await http.get(searchUrl, {
      params: {
        keywords: 'internship',
        location: 'India',
        f_E: '1', // Entry level
        f_TP: '1', // Past 24 hours
        start: 0
      }
    });
    
    const $ = cheerio.load(response.data);
    const internships = [];
    
    $('.job-search-card').each((i, elem) => {
      internships.push({
        title: $(elem).find('.base-search-card__title').text().trim(),
        type: 'internship',
        organization: $(elem).find('.base-search-card__subtitle').text().trim(),
        location: $(elem).find('.job-search-card__location').text().trim(),
        link: $(elem).find('a').attr('href'),
        source: 'LinkedIn',
        active: true
      });
    });
    
    return internships;
  } catch (error) {
    console.error('Error fetching LinkedIn:', error.message);
    return [];
  }
}

// ============================================
// 4. COMPETITIONS - Real Sources
// ============================================

/**
 * Kaggle Competitions API
 */
async function fetchKaggleCompetitions() {
  const url = 'https://www.kaggle.com/api/v1/competitions/list';
  try {
    const response = await http.get(url);
    
    return response.data.map(comp => ({
      title: comp.title,
      type: 'competition',
      organization: 'Kaggle',
      description: comp.description,
      domain: comp.category || 'Data Science',
      requiredSkills: ['Python', 'Machine Learning', 'Data Analysis'],
      deadline: comp.deadline,
      prizePool: comp.reward,
      link: `https://www.kaggle.com/c/${comp.ref}`,
      source: 'Kaggle',
      active: comp.enabledDate && !comp.deadline
    }));
  } catch (error) {
    console.error('Error fetching Kaggle:', error.message);
    return [];
  }
}

/**
 * HackerRank Competitions
 */
async function fetchHackerRankCompetitions() {
  const url = 'https://www.hackerrank.com/rest/contests/upcoming';
  try {
    const response = await http.get(url);
    
    return response.data.models.map(contest => ({
      title: contest.name,
      type: 'competition',
      organization: 'HackerRank',
      description: contest.tag_line,
      domain: 'Programming',
      requiredSkills: ['Algorithms', 'Data Structures'],
      startDate: new Date(contest.epoch_starttime * 1000),
      endDate: new Date(contest.epoch_endtime * 1000),
      link: `https://www.hackerrank.com/contests/${contest.slug}`,
      source: 'HackerRank',
      active: true
    }));
  } catch (error) {
    console.error('Error fetching HackerRank:', error.message);
    return [];
  }
}

// ============================================
// Helper Functions
// ============================================

function parseAmount(text) {
  const match = text.match(/[\d,]+/);
  return match ? parseInt(match[0].replace(/,/g, '')) : null;
}

function parseDateRange(dateStr) {
  // Parse date ranges like "Jan 15-17, 2024"
  // Implement based on format
  return { start: new Date(), end: new Date() };
}

// ============================================
// Master Fetch Function
// ============================================

async function fetchAllOpportunities() {
  console.log('🔄 Fetching opportunities from real sources...');
  
  const results = await Promise.allSettled([
    // Government & verified scholarships
    fetchNSPScholarships(),

    // Hackathons (Devpost)
    fetchDevpostHackathons(),

    // Internships (LinkedIn)
    fetchLinkedInInternships(),

    // Programming competitions (HackerRank)
    fetchHackerRankCompetitions()
  ]);
  
  const allOpportunities = [];
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      allOpportunities.push(...result.value);
      console.log(`✓ Source ${index + 1}: ${result.value.length} opportunities`);
    } else {
      console.log(`✗ Source ${index + 1} failed:`, result.reason);
    }
  });
  
  console.log(`📊 Total fetched: ${allOpportunities.length} opportunities`);
  return allOpportunities;
}

module.exports = {
  fetchAllOpportunities,
  fetchNSPScholarships,
  fetchDevpostHackathons,
  fetchLinkedInInternships,
  fetchHackerRankCompetitions
};