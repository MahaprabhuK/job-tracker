from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import re

def clean_text(text: str) -> str:
    text = text.lower()
    text = re.sub(r'[^a-z0-9\s]', '', text)
    return text

def score_match(resume_text: str, jd_text: str) -> dict:
    if not resume_text or not jd_text:
        return {"score": 0.0, "missing_keywords": []}

    resume_clean = clean_text(resume_text)
    jd_clean = clean_text(jd_text)

    vectorizer = TfidfVectorizer(stop_words='english')
    vectors = vectorizer.fit_transform([resume_clean, jd_clean])

    score = cosine_similarity(vectors[0], vectors[1])[0][0]

    jd_words = set(jd_clean.split())
    resume_words = set(resume_clean.split())
    missing = [w for w in jd_words if w not in resume_words and len(w) > 4]
    missing = sorted(missing)[:20]

    return {
        "score": round(float(score), 3),
        "missing_keywords": missing
    }