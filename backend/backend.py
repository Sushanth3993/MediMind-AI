from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np

app = Flask(__name__)
CORS(app)  # Enable Cross-Origin Resource Sharing so React can talk to Flask

# Load the trained model and column list once when server starts
print("Loading AI Model...")
try:
    model = joblib.load('disease_prediction_model.pkl')
    symptom_columns = joblib.load('symptom_columns.pkl')
    print("Model loaded successfully.")
except FileNotFoundError:
    print("ERROR: Model files not found. Run 'train_model.py' first.")
    model = None
    symptom_columns = []

@app.route('/symptoms', methods=['GET'])
def get_symptoms():
    """Return list of symptoms for the dropdown/search"""
    # Format strings: 'skin_rash' -> 'Skin Rash'
    formatted_symptoms = [{'id': s, 'label': s.replace('_', ' ').title()} for s in symptom_columns]
    return jsonify(formatted_symptoms)

@app.route('/predict', methods=['POST'])
def predict():
    if not model:
        return jsonify({'error': 'Model not loaded'}), 500

    data = request.json
    selected_symptoms = data.get('symptoms', [])
    
    # Prepare the input vector (array of 0s)
    input_vector = np.zeros(len(symptom_columns))
    
    # Set 1 for every symptom the user selected
    for symptom in selected_symptoms:
        if symptom in symptom_columns:
            index = symptom_columns.index(symptom)
            input_vector[index] = 1
    
    # Make prediction
    prediction = model.predict([input_vector])[0]
    
    # Get confidence score (probability)
    probabilities = model.predict_proba([input_vector])
    confidence = np.max(probabilities) * 100
    
    return jsonify({
        'disease': prediction,
        'confidence': round(confidence, 2)
    })

if __name__ == '__main__':
    # Run on port 5000
    app.run(debug=True, port=5000)