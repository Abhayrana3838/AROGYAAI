#!/usr/bin/env python3
"""
Test script to verify dashboard data
"""

from server import app
from models import MealLog, db
from datetime import datetime, timedelta

def check_dashboard_data():
    """Check what data the dashboard should display"""
    with app.app_context():
        today = datetime.utcnow().date()
        
        # Get today's logs
        today_logs = MealLog.query.filter(
            MealLog.timestamp >= datetime.combine(today, datetime.min.time()),
            MealLog.timestamp < datetime.combine(today + timedelta(days=1), datetime.min.time())
        ).all()
        
        print(f"Today's date: {today}")
        print(f"Total logs found: {len(today_logs)}")
        
        if today_logs:
            today_total = sum(l.total_calories or 0 for l in today_logs)
            today_protein = sum(l.protein_g or 0 for l in today_logs)
            today_carbs = sum(l.carbs_g or 0 for l in today_logs)
            today_fat = sum(l.fat_g or 0 for l in today_logs)
            
            print(f"Today's nutrition totals:")
            print(f"  Calories: {today_total}")
            print(f"  Protein:  {today_protein}g")
            print(f"  Carbs:    {today_carbs}g")
            print(f"  Fat:      {today_fat}g")
            
            print(f"\nIndividual meal macros:")
            for log in today_logs:
                print(f"  Meal {log.id}: {log.protein_g}g protein, {log.carbs_g}g carbs, {log.fat_g}g fat")
        else:
            print("No meals found for today")

if __name__ == "__main__":
    check_dashboard_data()
