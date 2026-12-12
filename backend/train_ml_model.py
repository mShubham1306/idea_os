"""
Train ML Model for Startup Success Prediction
Uses dataset/big_startup_secsees_dataset.csv (66,368 real startups) plus any
stored user feedback (user_feedback_data.csv) and custom uploaded CSV datasets
(backend/data/custom_datasets/*.csv).
Trains a calibrated HistGradientBoostingClassifier and extracts sector benchmarks.
"""
import os
import re
import glob
import joblib
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import roc_auc_score, accuracy_score

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(BASE_DIR, '..', 'dataset', 'big_startup_secsees_dataset.csv')
OUTPUT_DIR = os.path.join(BASE_DIR, 'data')
MODEL_PATH = os.path.join(OUTPUT_DIR, 'startup_ml_model.joblib')
FEEDBACK_CSV = os.path.join(OUTPUT_DIR, 'user_feedback_data.csv')
CUSTOM_DATASETS_DIR = os.path.join(OUTPUT_DIR, 'custom_datasets')


def clean_text(text):
    if not isinstance(text, str):
        return ''
    text = text.replace('|', ' ').replace('-', ' ').replace('/', ' ')
    text = re.sub(r'[^a-zA-Z0-9\s]', ' ', text)
    return ' '.join(text.lower().split())


def _normalize_dataframe(df, source_name='custom'):
    """Normalize flexible CSV schemas into standard training columns."""
    cols = {c.lower().strip(): c for c in df.columns}

    def pick(*candidates):
        for cand in candidates:
            if cand in cols:
                return df[cols[cand]]
        return None

    name_col = pick('name', 'title', 'idea', 'idea_text', 'startup_name', 'company')
    cat_col = pick('category_list', 'category', 'sector', 'industry', 'tags')
    fund_col = pick('funding_total_usd', 'funding', 'funding_usd', 'valuation')
    rounds_col = pick('funding_rounds', 'rounds')
    status_col = pick('status', 'outcome', 'label', 'result')

    out = pd.DataFrame()
    out['name'] = name_col.fillna('Unnamed Startup').astype(str) if name_col is not None else 'Unnamed Startup'
    if cat_col is not None and name_col is not None:
        out['category_list'] = (cat_col.fillna('').astype(str) + ' ' + name_col.fillna('').astype(str)).str.strip()
    elif cat_col is not None:
        out['category_list'] = cat_col.fillna('general').astype(str)
    else:
        out['category_list'] = out['name']

    out['funding_total_usd'] = fund_col if fund_col is not None else 0
    out['funding_rounds'] = rounds_col if rounds_col is not None else 1
    out['status'] = status_col.fillna('operating').astype(str) if status_col is not None else 'operating'
    out['source'] = source_name
    return out


def train_and_save():
    print(f'Loading primary dataset from: {DATASET_PATH}')
    if not os.path.exists(DATASET_PATH):
        raise FileNotFoundError(f'Dataset not found at {DATASET_PATH}')

    frames = []
    primary_df = pd.read_csv(DATASET_PATH)
    primary_df['source'] = 'big_startup_secsees_dataset.csv'
    frames.append(primary_df[['name', 'category_list', 'funding_total_usd', 'funding_rounds', 'status', 'source']])

    extra_sources = []
    if os.path.exists(FEEDBACK_CSV):
        try:
            fb_df = pd.read_csv(FEEDBACK_CSV)
            if len(fb_df) > 0:
                frames.append(_normalize_dataframe(fb_df, 'user_feedback_data.csv'))
                extra_sources.append(f'user_feedback_data.csv ({len(fb_df)})')
        except Exception as e:
            print(f'[train_ml_model] Skipping feedback CSV: {e}')

    if os.path.isdir(CUSTOM_DATASETS_DIR):
        for csv_path in sorted(glob.glob(os.path.join(CUSTOM_DATASETS_DIR, '*.csv'))):
            try:
                cdf = pd.read_csv(csv_path)
                if len(cdf) > 0:
                    fname = os.path.basename(csv_path)
                    frames.append(_normalize_dataframe(cdf, fname))
                    extra_sources.append(f'{fname} ({len(cdf)})')
            except Exception as e:
                print(f'[train_ml_model] Skipping custom dataset {csv_path}: {e}')

    df = pd.concat(frames, ignore_index=True)
    print(f'Total combined rows loaded: {len(df)}')

    df['category_clean'] = df['category_list'].apply(clean_text)
    df['name_clean'] = df['name'].fillna('').astype(str)
    df['funding_numeric'] = pd.to_numeric(df['funding_total_usd'], errors='coerce').fillna(0)
    df['rounds_numeric'] = pd.to_numeric(df['funding_rounds'], errors='coerce').fillna(1)
    df['status_clean'] = df['status'].fillna('operating').astype(str).str.lower()

    df['target'] = np.where(
        df['status_clean'].isin(['acquired', 'ipo', 'success', '1', 'true', 'funded']) |
        ((df['status_clean'] == 'operating') & (df['funding_numeric'] >= 500000)),
        1,
        0
    )

    print('Computing sector benchmarks & comparables...')
    sector_stats = {}
    df['primary_cat'] = df['category_clean'].apply(lambda x: x.split()[0] if x else 'general')

    grouped = df.groupby('primary_cat')
    for cat, group in grouped:
        if len(group) >= 15:
            funded = group[group['funding_numeric'] > 0]['funding_numeric']
            med_fund = float(funded.median()) if len(funded) > 0 else 250000.0
            p25_fund = float(funded.quantile(0.25)) if len(funded) > 0 else 50000.0
            p75_fund = float(funded.quantile(0.75)) if len(funded) > 0 else 2000000.0
            p90_fund = float(funded.quantile(0.90)) if len(funded) > 0 else 10000000.0

            success_examples = group[group['target'] == 1][['name', 'funding_numeric', 'status']].head(3).to_dict(orient='records')
            risk_examples = group[group['status_clean'] == 'closed'][['name', 'funding_numeric', 'status']].head(2).to_dict(orient='records')

            sector_stats[cat] = {
                'count': int(len(group)),
                'success_rate': round(float(group['target'].mean() * 100), 1),
                'median_funding': med_fund,
                'p25_funding': p25_fund,
                'p75_funding': p75_fund,
                'p90_funding': p90_fund,
                'success_examples': success_examples,
                'risk_examples': risk_examples,
            }

    all_funded = df[df['funding_numeric'] > 0]['funding_numeric']
    global_stats = {
        'total_startups': int(len(df)),
        'global_success_rate': round(float(df['target'].mean() * 100), 1),
        'global_median_funding': float(all_funded.median()) if len(all_funded) > 0 else 250000.0,
        'global_p25_funding': float(all_funded.quantile(0.25)) if len(all_funded) > 0 else 50000.0,
        'global_p75_funding': float(all_funded.quantile(0.75)) if len(all_funded) > 0 else 2000000.0,
        'global_p90_funding': float(all_funded.quantile(0.90)) if len(all_funded) > 0 else 10000000.0,
        'total_sectors': int(len(sector_stats)),
        'extra_sources': extra_sources,
    }

    print('Fitting TF-IDF Vectorizer...')
    tfidf = TfidfVectorizer(max_features=500, ngram_range=(1, 2), stop_words='english')
    X_text = tfidf.fit_transform(df['category_clean']).toarray()

    X_features = np.hstack([
        X_text,
        df[['rounds_numeric']].values
    ])
    y = df['target'].values

    X_train, X_test, y_train, y_test = train_test_split(
        X_features, y, test_size=0.15, random_state=42, stratify=y
    )

    print('Training HistGradientBoostingClassifier...')
    clf = HistGradientBoostingClassifier(
        max_iter=120,
        learning_rate=0.08,
        max_leaf_nodes=31,
        min_samples_leaf=20,
        random_state=42
    )
    clf.fit(X_train, y_train)

    y_pred_proba = clf.predict_proba(X_test)[:, 1]
    auc = roc_auc_score(y_test, y_pred_proba)
    acc = accuracy_score(y_test, (y_pred_proba >= 0.5).astype(int))

    print(f'Validation Accuracy: {acc * 100:.2f}% | ROC-AUC: {auc:.4f}')

    model_bundle = {
        'model': clf,
        'tfidf': tfidf,
        'feature_count': int(X_features.shape[1]),
        'sector_stats': sector_stats,
        'global_stats': global_stats,
        'metrics': {
            'accuracy': round(float(acc * 100), 2),
            'roc_auc': round(float(auc), 4),
            'training_samples': int(len(X_train)),
            'test_samples': int(len(X_test)),
        }
    }

    os.makedirs(OUTPUT_DIR, exist_ok=True)
    joblib.dump(model_bundle, MODEL_PATH, compress=3)
    print(f'Model saved to: {MODEL_PATH} ({os.path.getsize(MODEL_PATH) / 1024:.1f} KB)')
    return model_bundle


if __name__ == '__main__':
    train_and_save()