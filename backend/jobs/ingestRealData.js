// backend/jobs/ingestRealData.js
/**
 * Job to fetch real opportunities and save to MongoDB
 * Run this daily via cron or manually
 */

const mongoose = require('mongoose');
const Opportunity = require('../src/models/Opportunity');
const { fetchAllOpportunities } = require('../integrations/realDataSources');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

async function ingestRealData() {
  try {
    // Connect to MongoDB
    console.log('Connecting to MongoDB...');
    console.log('URI:', process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship_portal');
    
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship_portal');
    console.log('✓ Connected to MongoDB');
    
    // Fetch from all sources
    console.log('Fetching opportunities from real sources...');
    const opportunities = await fetchAllOpportunities();
    
    if (opportunities.length === 0) {
      console.log('⚠ No opportunities fetched. Check API connections.');
      return;
    }
    
    // Upsert to database (update if exists, insert if new)
    let inserted = 0;
    let updated = 0;
    let errors = 0;
    
    for (const opp of opportunities) {
      try {
        // Map scraper data to your schema format
        const mappedOpp = {
          title: opp.title,
          type: opp.type,
          provider: opp.organization, // Map organization → provider
          description: opp.description || 'No description available',
          eligibility: {
            minCgpa: opp.minCGPA || 0,
            skillsRequired: opp.requiredSkills || [],
            years: opp.eligibleYears || [],
            needBased: opp.financialNeed || false
          },
          tags: opp.domain ? [opp.domain] : [],
          deadline: opp.deadline ? new Date(opp.deadline) : new Date(Date.now() + 30*24*60*60*1000), // Default 30 days
          mode: opp.remote ? 'online' : (opp.location ? 'onsite' : 'hybrid'),
          stipend: opp.amount ? `₹${opp.amount}` : (opp.stipend ? 'Available' : 'Unpaid'),
          link: opp.link || '#',
          source: opp.source || 'external',
          isActive: opp.active !== false,
          lastUpdated: new Date()
        };
        
        // Use external ID as unique identifier
        const filter = { 
          title: mappedOpp.title, 
          provider: mappedOpp.provider,
          source: mappedOpp.source 
        };
        
        const result = await Opportunity.findOneAndUpdate(
          filter,
          mappedOpp,
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        
        // Check if it was newly created
        const existingDoc = await Opportunity.findOne(filter);
        if (existingDoc && !existingDoc.lastUpdated) {
          inserted++;
        } else {
          updated++;
        }
        
      } catch (error) {
        errors++;
        console.error(`Error saving opportunity "${opp.title}":`, error.message);
      }
    }
    
    console.log('✓ Data ingestion complete!');
    console.log(`  - Total fetched: ${opportunities.length}`);
    console.log(`  - Successfully processed: ${inserted + updated}`);
    console.log(`  - Errors: ${errors}`);
    
    // Deactivate old opportunities (not updated in last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const deactivated = await Opportunity.updateMany(
      { 
        lastUpdated: { $lt: sevenDaysAgo }, 
        active: true 
      },
      { active: false }
    );
    
    console.log(`  - Deactivated ${deactivated.modifiedCount} old opportunities`);
    
  } catch (error) {
    console.error('❌ Error in data ingestion:', error);
    console.error('Full error:', error.stack);
  } finally {
    await mongoose.connection.close();
    console.log('✓ Disconnected from MongoDB');
  }
}

// Run if called directly
if (require.main === module) {
  ingestRealData()
    .then(() => {
      console.log('Ingestion complete!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Fatal error:', error);
      process.exit(1);
    });
}

module.exports = { ingestRealData };