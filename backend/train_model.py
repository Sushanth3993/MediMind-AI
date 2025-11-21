import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
import joblib

def train_model():
    print("--- 1. Loading Data ---")
    try:
        # Load the datasets
        train_df = pd.read_csv('Training.csv')
        test_df = pd.read_csv('Testing.csv')
    except FileNotFoundError:
        print("Error: 'Training.csv' or 'Testing.csv' not found in backend folder.")
        return

    # CLEANING: This dataset often has an empty column named 'Unnamed: 133' at the end.
    # We drop any column that includes 'Unnamed' in its name.
    train_df = train_df.loc[:, ~train_df.columns.str.contains('^Unnamed')]
    test_df = test_df.loc[:, ~test_df.columns.str.contains('^Unnamed')]

    # Separate Features (Symptoms) and Target (Prognosis/Disease)
    X_train = train_df.drop('prognosis', axis=1)
    y_train = train_df['prognosis']
    
    X_test = test_df.drop('prognosis', axis=1)
    y_test = test_df['prognosis']

    print(f"Training samples: {len(X_train)} | Testing samples: {len(X_test)}")
    print(f"Total Symptoms detected: {len(X_train.columns)}")

    print("\n--- 2. Training Random Forest ---")
    # n_estimators=100 means we use 100 decision trees for better accuracy
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)

    print("\n--- 3. Evaluating Model ---")
    predictions = model.predict(X_test)
    accuracy = accuracy_score(y_test, predictions)
    print(f"Model Accuracy: {accuracy * 100:.2f}%")

    print("\n--- 4. Saving Artifacts ---")
    # We save the model AND the list of columns.
    # This is crucial so the frontend knows which order to send the symptoms in.
    joblib.dump(model, 'disease_prediction_model.pkl')
    joblib.dump(X_train.columns.tolist(), 'symptom_columns.pkl')
    print("Success! Model and columns saved.")

if __name__ == "__main__":
    train_model()