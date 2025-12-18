// backend/src/services/recommendationService.js

const Profile = require('../models/Profile');
const Opportunity = require('../models/Opportunity');
const Feedback = require('../models/Feedback');
const RecommendationLog = require('../models/RecommendationLog');

/**
 * Calculate skill match score (0-100)
 * Compares student skills with required skills
 */
function calculateSkillScore(studentSkills, requiredSkills) {
  if (!requiredSkills || requiredSkills.length === 0) return 50; // neutral if no requirements
  if (!studentSkills || studentSkills.length === 0) return 0;

  const studentSkillsLower = studentSkills.map(s => s.toLowerCase());
  const requiredSkillsLower = requiredSkills.map(s => s.toLowerCase());
  
  const matchCount = requiredSkillsLower.filter(req => 
    studentSkillsLower.some(stud => stud.includes(req) || req.includes(stud))
  ).length;
  
  return Math.min(100, (matchCount / requiredSkillsLower.length) * 100);
}

/**
 * Calculate CGPA eligibility score (0-100)
 */
function calculateCGPAScore(studentCGPA, minCGPA) {
  if (!minCGPA) return 100; // no requirement
  if (!studentCGPA) return 0;
  
  if (studentCGPA >= minCGPA) {
    // Bonus for exceeding minimum
    const excess = studentCGPA - minCGPA;
    return Math.min(100, 100 + (excess * 10));
  } else {
    // Penalty for not meeting (but not zero)
    const deficit = minCGPA - studentCGPA;
    return Math.max(0, 50 - (deficit * 50));
  }
}

/**
 * Calculate location preference score (0-100)
 */
function calculateLocationScore(studentLocationPref, opportunityLocation, opportunityRemote) {
  if (opportunityRemote) return 100; // remote = perfect match
  if (!opportunityLocation) return 50; // no location specified
  if (!studentLocationPref) return 50; // student has no preference
  
  const prefLower = studentLocationPref.toLowerCase();
  const oppLower = opportunityLocation.toLowerCase();
  
  if (prefLower === oppLower) return 100;
  if (prefLower.includes(oppLower) || oppLower.includes(prefLower)) return 80;
  return 30;
}

/**
 * Calculate domain/interest match score (0-100)
 */
function calculateDomainScore(studentInterests, opportunityDomain) {
  if (!opportunityDomain) return 50;
  if (!studentInterests || studentInterests.length === 0) return 50;
  
  const interestsLower = studentInterests.map(i => i.toLowerCase());
  const domainLower = opportunityDomain.toLowerCase();
  
  const hasMatch = interestsLower.some(interest => 
    interest.includes(domainLower) || domainLower.includes(interest)
  );
  
  return hasMatch ? 100 : 40;
}

/**
 * Calculate financial need alignment (0-100)
 * Higher score if student has financial need and opportunity offers stipend/funding
 */
function calculateFinancialScore(studentFinancialNeed, opportunityStipend, opportunityAmount) {
  if (!studentFinancialNeed) return 50; // neutral if no need
  
  if (opportunityStipend || (opportunityAmount && opportunityAmount > 0)) {
    return 100; // perfect match
  }
  
  return 20; // has need but no funding
}

/**
 * Calculate year eligibility score
 */
function calculateYearScore(studentYear, eligibleYears) {
  if (!eligibleYears || eligibleYears.length === 0) return 100;
  if (!studentYear) return 50;
  
  return eligibleYears.includes(studentYear) ? 100 : 0;
}

/**
 * Adjust score based on user feedback history
 * Boost opportunities similar to ones they interacted with positively
 */
async function getCollaborativeBoost(userId, opportunityId, opportunityType) {
  try {
    const userFeedback = await Feedback.find({ 
      userId, 
      action: { $in: ['save', 'apply', 'click'] } 
    }).limit(50);
    
    if (userFeedback.length === 0) return 0;
    
    // Boost if same type
    const sameTypeCount = userFeedback.filter(f => 
      f.opportunityType === opportunityType
    ).length;
    
    return Math.min(15, sameTypeCount * 2);
  } catch (error) {
    console.error('Error calculating collaborative boost:', error);
    return 0;
  }
}

/**
 * Generate human-readable explanation
 */
function generateExplanation(featureScores, profile, opportunity) {
  const reasons = [];
  
  if (featureScores.skills >= 80) {
    reasons.push(`Strong skills match (${Math.round(featureScores.skills)}%)`);
  } else if (featureScores.skills >= 50) {
    reasons.push(`Partial skills match (${Math.round(featureScores.skills)}%)`);
  }
  
  if (featureScores.cgpa >= 100) {
    reasons.push('Exceeds CGPA requirement');
  } else if (featureScores.cgpa >= 90) {
    reasons.push('Meets CGPA requirement');
  }
  
  if (featureScores.location >= 90) {
    reasons.push(opportunity.remote ? 'Remote-friendly' : 'Preferred location');
  }
  
  if (featureScores.domain >= 80) {
    reasons.push('Aligns with your interests');
  }
  
  if (featureScores.financial >= 80 && profile.financialNeed) {
    reasons.push('Offers financial support');
  }
  
  if (reasons.length === 0) {
    reasons.push('May be worth exploring');
  }
  
  return reasons.join('; ');
}

/**
 * Main recommendation function
 * Returns ranked opportunities with scores and explanations
 */
async function getRecommendations(userId, filters = {}) {
  try {
    // 1. Fetch user profile
    const profile = await Profile.findOne({ userId });
    if (!profile) {
      throw new Error('Profile not found. Please complete your profile first.');
    }
    
    // 2. Build opportunity query
    const query = { active: true };
    
    if (filters.type) {
      query.type = filters.type; // scholarship, hackathon, internship, competition
    }
    
    if (filters.domain) {
      query.domain = new RegExp(filters.domain, 'i');
    }
    
    // 3. Fetch opportunities
    const opportunities = await Opportunity.find(query);
    
    if (opportunities.length === 0) {
      return [];
    }
    
    // 4. Score each opportunity
    const scoredOpportunities = await Promise.all(
      opportunities.map(async (opp) => {
        const featureScores = {
          skills: calculateSkillScore(profile.skills, opp.requiredSkills),
          cgpa: calculateCGPAScore(profile.cgpa, opp.minCGPA),
          location: calculateLocationScore(profile.locationPref, opp.location, opp.remote),
          domain: calculateDomainScore(profile.interests, opp.domain),
          financial: calculateFinancialScore(profile.financialNeed, opp.stipend, opp.amount),
          year: calculateYearScore(profile.year, opp.eligibleYears)
        };
        
        // Weighted average (customize weights as needed)
        const weights = {
          skills: 0.30,
          cgpa: 0.20,
          location: 0.15,
          domain: 0.15,
          financial: 0.10,
          year: 0.10
        };
        
        let baseScore = 0;
        for (const [feature, score] of Object.entries(featureScores)) {
          baseScore += score * weights[feature];
        }
        
        // Add collaborative filtering boost
        const collabBoost = await getCollaborativeBoost(userId, opp._id, opp.type);
        const finalScore = Math.min(100, baseScore + collabBoost);
        
        const explanation = generateExplanation(featureScores, profile, opp);
        
        return {
          opportunityId: opp._id,
          opportunity: opp,
          score: Math.round(finalScore * 10) / 10, // round to 1 decimal
          featureScores: {
            skills: Math.round(featureScores.skills),
            cgpa: Math.round(featureScores.cgpa),
            location: Math.round(featureScores.location),
            domain: Math.round(featureScores.domain),
            need: Math.round(featureScores.financial), // Renamed to match your model
            year: Math.round(featureScores.year)
          },
          explanation
        };
      })
    );
    
    // 5. Sort by score (descending)
    scoredOpportunities.sort((a, b) => b.score - a.score);
    
    // 6. Optional: Log recommendations for analysis
    try {
      // Log each recommendation separately using your existing model
      const logPromises = scoredOpportunities.map(r => 
        RecommendationLog.create({
          userId,
          opportunityId: r.opportunityId,
          score: r.score,
          featureScores: {
            skills: r.featureScores.skills,
            cgpa: r.featureScores.cgpa,
            location: r.featureScores.location,
            domain: r.featureScores.domain,
            need: r.featureScores.financial // Map 'financial' to 'need'
          },
          generatedAt: new Date()
        })
      );
      
      await Promise.all(logPromises);
    } catch (logError) {
      console.error('Failed to log recommendations:', logError);
      // Don't fail the request if logging fails
    }
    
    return scoredOpportunities;
  } catch (error) {
    console.error('Error in getRecommendations:', error);
    throw error;
  }
}

module.exports = {
  getRecommendations,
  calculateSkillScore,
  calculateCGPAScore,
  calculateLocationScore,
  calculateDomainScore,
  calculateFinancialScore
};