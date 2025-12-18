# recommender/ml_recommender.py
"""
Real Machine Learning Recommender System
Uses collaborative filtering + content-based features
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
import pickle
import os

class OpportunityRecommender:
    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.feature_names = [
            'skill_match_score',
            'cgpa_score',
            'location_score',
            'domain_score',
            'financial_score',
            'year_score',
            'user_avg_apply_rate',
            'opp_popularity',
            'user_domain_affinity',
            'time_to_deadline'
        ]
        
    def extract_features(self, profile, opportunity, feedback_history):
        """
        Extract features for ML model
        Returns: numpy array of features
        """
        features = {}
        
        # 1. Skill Match (Jaccard similarity)
        profile_skills = set([s.lower() for s in profile.get('skills', [])])
        opp_skills = set([s.lower() for s in opportunity.get('requiredSkills', [])])
        
        if len(profile_skills) > 0 and len(opp_skills) > 0:
            features['skill_match_score'] = len(profile_skills & opp_skills) / len(profile_skills | opp_skills)
        else:
            features['skill_match_score'] = 0.0
            
        # 2. CGPA Score (normalized)
        min_cgpa = opportunity.get('minCGPA', 0)
        user_cgpa = profile.get('cgpa', 0)
        if min_cgpa > 0:
            features['cgpa_score'] = min(1.0, user_cgpa / min_cgpa)
        else:
            features['cgpa_score'] = 1.0
            
        # 3. Location Match
        if opportunity.get('remote'):
            features['location_score'] = 1.0
        elif profile.get('locationPref') and opportunity.get('location'):
            features['location_score'] = 1.0 if profile['locationPref'].lower() in opportunity['location'].lower() else 0.3
        else:
            features['location_score'] = 0.5
            
        # 4. Domain Match
        profile_interests = set([i.lower() for i in profile.get('interests', [])])
        opp_domain = opportunity.get('domain', '').lower()
        features['domain_score'] = 1.0 if any(interest in opp_domain or opp_domain in interest for interest in profile_interests) else 0.3
        
        # 5. Financial Alignment
        has_need = profile.get('financialNeed', False)
        has_funding = opportunity.get('stipend') or opportunity.get('amount', 0) > 0
        features['financial_score'] = 1.0 if (has_need and has_funding) else 0.5
        
        # 6. Year Eligibility
        eligible_years = opportunity.get('eligibleYears', [])
        user_year = profile.get('year')
        if not eligible_years:
            features['year_score'] = 1.0
        else:
            features['year_score'] = 1.0 if user_year in eligible_years else 0.0
            
        # 7. User Apply Rate (from feedback)
        if feedback_history:
            apply_count = sum(1 for f in feedback_history if f['action'] == 'apply')
            view_count = sum(1 for f in feedback_history if f['action'] == 'view')
            features['user_avg_apply_rate'] = apply_count / max(view_count, 1)
        else:
            features['user_avg_apply_rate'] = 0.1  # Cold start
            
        # 8. Opportunity Popularity (from feedback)
        # This would come from aggregated feedback data
        features['opp_popularity'] = 0.5  # Placeholder
        
        # 9. User's Affinity for this Opportunity Type
        if feedback_history:
            type_interactions = sum(1 for f in feedback_history 
                                   if f.get('opportunityType') == opportunity.get('type'))
            features['user_domain_affinity'] = min(1.0, type_interactions / 10)
        else:
            features['user_domain_affinity'] = 0.0
            
        # 10. Time Pressure (days to deadline)
        deadline = opportunity.get('deadline')
        if deadline:
            from datetime import datetime
            days_left = (datetime.fromisoformat(deadline.replace('Z', '+00:00')) - datetime.now()).days
            features['time_to_deadline'] = max(0, min(1.0, days_left / 30))  # Normalize to 30 days
        else:
            features['time_to_deadline'] = 0.5
            
        return np.array([features[name] for name in self.feature_names])
    
    def train(self, training_data):
        """
        Train the model on historical interaction data
        
        training_data: List of dicts with keys:
            - profile: user profile dict
            - opportunity: opportunity dict
            - feedback_history: list of past feedback
            - label: 1 if user applied, 0 otherwise
        """
        X = []
        y = []
        
        for data_point in training_data:
            features = self.extract_features(
                data_point['profile'],
                data_point['opportunity'],
                data_point['feedback_history']
            )
            X.append(features)
            y.append(data_point['label'])
            
        X = np.array(X)
        y = np.array(y)
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        
        # Scale features
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        
        # Train Gradient Boosting model
        self.model = GradientBoostingRegressor(
            n_estimators=100,
            learning_rate=0.1,
            max_depth=5,
            random_state=42
        )
        
        self.model.fit(X_train_scaled, y_train)
        
        # Evaluate
        train_score = self.model.score(X_train_scaled, y_train)
        test_score = self.model.score(X_test_scaled, y_test)
        
        print(f"Training R² Score: {train_score:.4f}")
        print(f"Testing R² Score: {test_score:.4f}")
        
        # Feature importance
        importance = self.model.feature_importances_
        for name, imp in zip(self.feature_names, importance):
            print(f"{name}: {imp:.4f}")
            
        return train_score, test_score
    
    def predict(self, profile, opportunity, feedback_history):
        """
        Predict the likelihood of user applying to this opportunity
        Returns: score (0-100), feature_contributions dict
        """
        if self.model is None:
            raise ValueError("Model not trained yet!")
            
        features = self.extract_features(profile, opportunity, feedback_history)
        features_scaled = self.scaler.transform(features.reshape(1, -1))
        
        # Get prediction
        raw_score = self.model.predict(features_scaled)[0]
        score = max(0, min(100, raw_score * 100))  # Scale to 0-100
        
        # Get feature contributions (SHAP-like)
        feature_contributions = {}
        base_prediction = self.model.predict(np.zeros((1, len(self.feature_names))))[0]
        
        for i, name in enumerate(self.feature_names):
            feature_only = np.zeros((1, len(self.feature_names)))
            feature_only[0, i] = features[i]
            contribution = self.model.predict(self.scaler.transform(feature_only))[0] - base_prediction
            feature_contributions[name] = contribution * 100
            
        return score, feature_contributions
    
    def save_model(self, filepath='models/recommender_model.pkl'):
        """Save trained model and scaler"""
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        with open(filepath, 'wb') as f:
            pickle.dump({
                'model': self.model,
                'scaler': self.scaler,
                'feature_names': self.feature_names
            }, f)
        print(f"Model saved to {filepath}")
    
    def load_model(self, filepath='models/recommender_model.pkl'):
        """Load trained model and scaler"""
        with open(filepath, 'rb') as f:
            data = pickle.load(f)
            self.model = data['model']
            self.scaler = data['scaler']
            self.feature_names = data['feature_names']
        print(f"Model loaded from {filepath}")


# Example usage for training
if __name__ == "__main__":
    recommender = OpportunityRecommender()
    
    # Example: Generate synthetic training data from your database
    # In production, this would come from RecommendationLog + Feedback collections
    
    training_data = [
        {
            'profile': {
                'skills': ['Python', 'Machine Learning'],
                'cgpa': 8.5,
                'locationPref': 'Remote',
                'interests': ['AI', 'Data Science'],
                'year': 3
            },
            'opportunity': {
                'requiredSkills': ['Python', 'TensorFlow'],
                'minCGPA': 8.0,
                'remote': True,
                'domain': 'Artificial Intelligence',
                'type': 'internship'
            },
            'feedback_history': [
                {'action': 'view', 'opportunityType': 'internship'},
                {'action': 'apply', 'opportunityType': 'internship'}
            ],
            'label': 1  # User applied
        },
        # Add more training examples...
    ]
    
    # Train model
    # recommender.train(training_data)
    # recommender.save_model()
    
    print("ML Recommender ready for training!")