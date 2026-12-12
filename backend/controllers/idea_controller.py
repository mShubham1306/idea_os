from backend.utils.keyword_extractor import extract_keywords
from backend.utils.dsa_ranker import rank_keywords
from backend.services.gemini_service import GeminiService
from backend.services.scoring_service import score_idea
from backend.services.language_service import LanguageService
from backend.services.ml_prediction_service import MLPredictionService
from backend.Database.db import db
from backend.models.idea_model import Idea
from backend.models.report_model import Report

ai_svc = GeminiService()
language = LanguageService()
ml_svc = MLPredictionService()


def _find_related_ideas(keywords, limit=3, exclude_idea_id=None):
    if not keywords:
        return []
    matches = []
    kwset = set(k.lower() for k in keywords)
    for idea in Idea.query.order_by(Idea.created_at.desc()).limit(50).all():
        if exclude_idea_id and idea.id == exclude_idea_id:
            continue
        if idea.description:
            desc_words = set(idea.description.lower().split())
            if kwset & desc_words:
                item = idea.to_dict()
                latest_report = idea.reports.order_by(Report.created_at.desc()).first()
                if latest_report:
                    item['report_id'] = latest_report.id
                    item['score'] = latest_report.score
                matches.append(item)
        if len(matches) >= limit:
            break
    return matches


def analyze_idea(idea_text=None, category=None, audio_bytes=None, audio_filename=None, llm_override=None):
    if not idea_text and audio_bytes:
        idea_text = language.transcribe_audio(audio_bytes, filename=audio_filename)

    if not idea_text:
        return {'error': 'No idea provided'}

    keywords = extract_keywords(idea_text)
    ranked = rank_keywords(keywords)

    score_data = score_idea(idea_text, keywords, category=category)
    score = score_data['score']
    sentiment = language.analyze_sentiment(idea_text)
    related = _find_related_ideas(keywords)

    # Machine Learning Prediction (Trained on primary 66k + feedback + custom datasets)
    ml_prediction = ml_svc.predict_idea(idea_text, category=category, keywords=keywords)

    # LLM Expansion & Structured Analysis grounded in ML dataset outputs
    expanded = ai_svc.generate_expansion(idea_text, ml_context=ml_prediction, req_override=llm_override)
    detailed = ai_svc.generate_detailed_analysis(idea_text, ml_context=ml_prediction, req_override=llm_override)
    llm_meta = detailed.pop('_llm_meta', None)

    # LLM Post-Evaluation Audit & Accuracy Verification
    gemini_audit = ai_svc.audit_and_verify_analysis(
        idea_text, ml_prediction, score_data, detailed, req_override=llm_override
    )
    audit_meta = gemini_audit.pop('_llm_meta', None)
    if not llm_meta:
        llm_meta = audit_meta

    summary = ai_svc.generate_summary(
        idea_text, score,
        score_data.get('idea_quality', 'Basic'),
        score_data.get('detected_sector', category or 'General'),
        detailed,
        req_override=llm_override,
    )

    try:
        idea = Idea(description=idea_text, category=category, title=idea_text[:100])
        db.session.add(idea)
        db.session.flush()

        report = Report(
            idea_id=idea.id,
            score=score,
            score_breakdown=str(score_data.get('detail', [])),
            sentiment=sentiment,
            execution_plan=expanded,
            keywords=','.join(keywords),
        )
        db.session.add(report)
        db.session.commit()
    except Exception as exc:
        db.session.rollback()
        return {'error': 'database error', 'details': str(exc)}

    try:
        from backend.services.analytics_service import generate_dashboard_stats
        generate_dashboard_stats.cache_clear()
    except Exception:
        pass

    sector_detail = {}
    try:
        from backend.services.market_intelligence_service import get_sector_detail
        sector_detail = get_sector_detail(category, idea_text)
    except Exception:
        pass

    return {
        'idea': idea.to_dict(),
        'report': report.to_dict(),
        'ranked_keywords': ranked,
        'sentiment': sentiment,
        'related_ideas': related,
        'score': score,
        'detailed_analysis': detailed,
        'score_breakdown': score_data.get('detail', []),
        'score_components': score_data.get('breakdown', {}),
        'scoring_explanations': score_data.get('explanations', {}),
        'dimension_info': score_data.get('dimension_info', {}),
        'idea_quality': score_data.get('idea_quality', 'Basic'),
        'improvement_tips': score_data.get('improvement_tips', []),
        'summary': summary,
        'detected_sector': score_data.get('detected_sector', category or 'General'),
        'related_sectors': score_data.get('related_sectors', []),
        'sector_intel': sector_detail,
        'execution_plan': expanded,
        'ml_prediction': ml_prediction,
        'gemini_audit': gemini_audit,
        'llm_meta': llm_meta or ai_svc.get_public_config(llm_override),
    }


def chat_with_copilot(data, llm_override=None):
    """Handle conversational queries grounded in active idea + dataset ML metrics."""
    idea_context = data.get('context') or {}
    message_history = data.get('history') or []
    user_message = data.get('message') or ''
    if not user_message:
        return {'error': 'Message cannot be empty'}
    return ai_svc.chat_about_idea(idea_context, message_history, user_message, req_override=llm_override)


def record_idea_feedback(data):
    """Record actual startup outcome for incremental ML dataset training."""
    idea_text = data.get('idea') or data.get('idea_text', '')
    category = data.get('category', 'general')
    status = data.get('status', 'operating')
    return ml_svc.ingest_user_feedback(idea_text, category, status)


def get_history():
    results = []
    for report in Report.query.order_by(Report.created_at.desc()).all():
        idea = Idea.query.get(report.idea_id)
        if idea:
            results.append({
                'id': report.id,
                'idea_id': idea.id,
                'idea': idea.description,
                'title': idea.title or idea.description[:60],
                'category': idea.category or 'General',
                'score': report.score,
                'sentiment': report.sentiment,
                'keywords': [k.strip() for k in (report.keywords or '').split(',') if k.strip()],
                'date': report.created_at.strftime('%Y-%m-%d'),
            })
    return results


def get_idea_report(report_id):
    """Hydrate a saved Idea + Report into the full relational analysis payload."""
    report = Report.query.get(report_id)
    if not report:
        report = Report.query.filter_by(idea_id=report_id).order_by(Report.created_at.desc()).first()
    if not report:
        return None

    idea = Idea.query.get(report.idea_id)
    if not idea:
        return None

    idea_text = idea.description or idea.title or ''
    category = idea.category
    keywords = [k.strip() for k in (report.keywords or '').split(',') if k.strip()] or extract_keywords(idea_text)
    ranked = rank_keywords(keywords)
    score_data = score_idea(idea_text, keywords, category=category)
    score = report.score if report.score is not None else score_data['score']
    sentiment = report.sentiment or language.analyze_sentiment(idea_text)
    related = _find_related_ideas(keywords, exclude_idea_id=idea.id)

    ml_prediction = ml_svc.predict_idea(idea_text, category=category, keywords=keywords)
    detailed = ai_svc._fallback_detailed(idea_text)
    gemini_audit = ai_svc._fallback_audit(idea_text, ml_prediction, score_data)
    summary = ai_svc._fallback_summary(
        idea_text,
        score,
        score_data.get('idea_quality', 'Basic'),
        score_data.get('detected_sector', category or 'General'),
        detailed,
    )

    sector_detail = {}
    try:
        from backend.services.market_intelligence_service import get_sector_detail
        sector_detail = get_sector_detail(category, idea_text)
    except Exception:
        pass

    return {
        'idea': idea.to_dict(),
        'report': report.to_dict(),
        'ranked_keywords': ranked,
        'sentiment': sentiment,
        'related_ideas': related,
        'score': score,
        'detailed_analysis': detailed,
        'score_breakdown': score_data.get('detail', []),
        'score_components': score_data.get('breakdown', {}),
        'scoring_explanations': score_data.get('explanations', {}),
        'dimension_info': score_data.get('dimension_info', {}),
        'idea_quality': score_data.get('idea_quality', 'Basic'),
        'improvement_tips': score_data.get('improvement_tips', []),
        'summary': summary,
        'detected_sector': score_data.get('detected_sector', category or 'General'),
        'related_sectors': score_data.get('related_sectors', []),
        'sector_intel': sector_detail,
        'execution_plan': report.execution_plan or ai_svc._fallback_expansion(idea_text),
        'ml_prediction': ml_prediction,
        'gemini_audit': gemini_audit,
    }
