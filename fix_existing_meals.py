#!/usr/bin/env python3
"""
Script to fix existing meal logs that have zero macro values
This updates meal logs to calculate macros from the food's nutrition data
"""

from server import app
from models import MealLog, FoodItem, Nutrients, db
from datetime import datetime, timedelta

def fix_existing_meals():
    """Update existing meal logs with proper macro values"""
    
    with app.app_context():
        print("🔧 Fixing existing meal logs with macro values...")
        
        # Get all meal logs that have zero macros but have food_id
        meals_to_fix = MealLog.query.filter(
            MealLog.food_id.isnot(None),
            (MealLog.protein_g == 0.0) | (MealLog.fat_g == 0.0) | (MealLog.carbs_g == 0.0)
        ).all()
        
        # Also get today's meals specifically to ensure they're updated
        today = datetime.utcnow().date()
        today_meals = MealLog.query.filter(
            MealLog.timestamp >= datetime.combine(today, datetime.min.time()),
            MealLog.timestamp < datetime.combine(today + timedelta(days=1), datetime.min.time()),
            MealLog.food_id.isnot(None),
            (MealLog.protein_g == 0.0) | (MealLog.fat_g == 0.0) | (MealLog.carbs_g == 0.0)
        ).all()
        
        if today_meals:
            meals_to_fix.extend(today_meals)
        
        print(f"Found {len(meals_to_fix)} meal logs to fix")
        
        updated_count = 0
        for meal in meals_to_fix:
            # Get the food and its nutrients
            food = FoodItem.query.get(meal.food_id)
            if food:
                nutrients = Nutrients.query.filter_by(food_id=food.id).first()
                if nutrients:
                    # Calculate macros based on quantity
                    # The nutrients are already per serving, so multiply by quantity
                    meal.protein_g = float(nutrients.protein_g or 0) * meal.quantity
                    meal.fat_g = float(nutrients.fat_g or 0) * meal.quantity  
                    meal.carbs_g = float(nutrients.carbs_g or 0) * meal.quantity
                    
                    print(f"  Updated meal {meal.id}: {food.name}")
                    print(f"    Protein: {meal.protein_g}g, Carbs: {meal.carbs_g}g, Fat: {meal.fat_g}g")
                    updated_count += 1
        
        # Commit changes
        if updated_count > 0:
            db.session.commit()
            print(f"✅ Successfully updated {updated_count} meal logs!")
        else:
            print("ℹ️ No meal logs needed fixing.")

if __name__ == "__main__":
    fix_existing_meals()
