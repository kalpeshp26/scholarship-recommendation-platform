# recommender/app.py
"""
FastAPI service for ML-powered recommendations
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional
import uvicorn
from ml_recommender import OpportunityRecommender

app = FastAPI(title="Opportunity Recommender API")

# CORS middleware for Node.js backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load trained model
recommender = OpportunityRecommender()
try:
    recommender.load_model('models/recommender_model.pkl')
    print("✓ ML Model loaded successfully")
except Exception as e:
    print(f"⚠ Warning: Could not load model - {e}")
    print("  Model will need to be trained first")

# Request/Response Models
class Profile(BaseModel):
    skills: List[str]
    cgpa: float
    locationPref: Optional[str]
    interests: List[str]
    financialNeed: bool
    year: int

class Opportunity(BaseModel):
    _id: str
    title: str
    type: str
    requiredSkills: List[str]
    minCGPA: Optional[float]
    location: Optional[str]
    remote: bool
    domain: Optional[str]
    deadline: Optional[str]
    stipend: Optional[bool]
    amount: Optional[float]
    eligibleYears: Optional[List[int]]

class Feedback(BaseModel):
    action: str
    opportunityType: Optional[str]

class ScoreRequest(BaseModel):
    profile: Profile
    opportunities: List[Opportunity]
    feedback: List[Feedback]

class OpportunityScore(BaseModel):
    opportunityId: str
    score: float
    featureContributions: Dict[str, float]
    explanation: str

class ScoreResponse(BaseModel):
    recommendations: List[OpportunityScore]

@app.get("/")
def root():
    return {
        "service": "Opportunity Recommender ML Service",
        "status": "running",
        "model_loaded": recommender.model is not None
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "model_ready": recommender.model is not None
    }

@app.post("/score", response_model=ScoreResponse)
def score_opportunities(request: ScoreRequest):
    """
    Score all opportunities for a given user profile
    Returns ranked list with ML-based scores
    """
    if recommender.model is None:
        raise HTTPException(
            status_code=503,
            detail="ML model not loaded. Please train the model first."
        )
    
    recommendations = []
    
    for opp in request.opportunities:
        try:
            # Convert Pydantic models to dicts
            profile_dict = request.profile.dict()
            opp_dict = opp.dict()
            feedback_list = [f.dict() for f in request.feedback]
            
            # Get ML prediction
            score, contributions = recommender.predict(
                profile_dict,
                opp_dict,
                feedback_list
            )
            
            # Generate explanation
            explanation = generate_explanation(score, contributions, opp_dict)
            
            recommendations.append(OpportunityScore(
                opportunityId=opp._id,
                score=round(score, 1),
                featureContributions=contributions,
                explanation=explanation
            ))
            
        except Exception as e:
            print(f"Error scoring opportunity {opp._id}: {e}")
            continue
    
    # Sort by score descending
    recommendations.sort(key=lambda x: x.score, reverse=True)
    
    return ScoreResponse(recommendations=recommendations)

def generate_explanation(score: float, contributions: Dict, opportunity: Dict) -> str:
    """Generate human-readable explanation from ML predictions"""
    top_features = sorted(contributions.items(), key=lambda x: abs(x[1]), reverse=True)[:3]
    
    explanations = []
    
    feature_messages = {
        'skill_match_score': 'strong skills alignment',
        'cgpa_score': 'meets academic requirements',
        'location_score': 'good location fit',
        'domain_score': 'matches your interests',
        'financial_score': 'offers financial support',
        'user_avg_apply_rate': 'based on your application history',
        'user_domain_affinity': f'you engage with {opportunity.get("type", "similar")} opportunities',
        'time_to_deadline': 'application deadline approaching'
    }
    
    for feature, contribution in top_features:
        if contribution > 5:  # Only mention significant positive contributions
            msg = feature_messages.get(feature, feature.replace('_', ' '))
            explanations.append(msg)
    
    if score >= 80:
        prefix = "Highly recommended:"
    elif score >= 60:
        prefix = "Good match:"
    else:
        prefix = "May be worth exploring:"
    
    if explanations:
        return f"{prefix} {', '.join(explanations)}"
    else:
        return "Based on your profile and preferences"

@app.post("/train")
async def trigger_training():
    """
    Endpoint to trigger model retraining
    In production, this would fetch data from MongoDB and retrain
    """
    return {
        "status": "Training endpoint - implement with your MongoDB data",
        "note": "See train_from_mongodb.py for implementation"
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)