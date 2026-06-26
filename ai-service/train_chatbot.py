import json
import numpy as np
import pickle
import os
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline

def clean_text(text):
    # Regex cleanups can be added here
    return text.lower()

def train():
    data_path = os.path.join(os.path.dirname(__file__), 'data', 'intents.json')
    with open(data_path, 'r', encoding='utf-8') as f:
        intents = json.load(f)
        
    X = []
    y = []
    
    for intent in intents['intents']:
        tag = intent['tag']
        for pattern in intent['patterns']:
            # Xóa các entity placeholder kiểu {keyword}, {category} để không bị nhiễu
            cleaned = pattern.replace("{keyword}", "").replace("{category}", "")
            X.append(clean_text(cleaned))
            y.append(tag)
            
    # Tạo pipeline với TF-IDF và thuật toán Naive Bayes
    model = make_pipeline(TfidfVectorizer(), MultinomialNB())
    
    print("Đang huấn luyện mô hình...")
    model.fit(X, y)
    print("Đã huấn luyện xong!")
    
    # Lưu mô hình
    model_path = os.path.join(os.path.dirname(__file__), 'chatbot_model.pkl')
    with open(model_path, 'wb') as f:
        pickle.dump(model, f)
        
    print(f"Mô hình đã được lưu tại {model_path}")

if __name__ == "__main__":
    train()
