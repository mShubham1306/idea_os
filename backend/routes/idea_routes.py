from flask import Blueprint, request, jsonify
from backend.controllers.idea_controller import (
    analyze_idea,
    get_history,
    get_idea_report,
    chat_with_copilot,
    record_idea_feedback,
    ai_svc,
    ml_svc,
)

idea_bp = Blueprint('idea', __name__)


def _extract_llm_override():
    return {
        'api_key': request.headers.get('X-LLM-Api-Key', '').strip(),
        'model': request.headers.get('X-LLM-Model', '').strip(),
        'provider': request.headers.get('X-LLM-Provider', '').strip(),
        'base_url': request.headers.get('X-LLM-Base-Url', '').strip(),
    }


@idea_bp.route('/analyze', methods=['POST'])
def analyze():
    idea_text = None
    category = None
    audio_bytes = None
    audio_filename = None

    if request.content_type and request.content_type.startswith('multipart/form-data'):
        file = request.files.get('audio')
        if file:
            audio_bytes = file.read()
            audio_filename = file.filename
        idea_text = request.form.get('idea') or request.form.get('description')
        category = request.form.get('category')
    else:
        payload = request.get_json() or {}
        idea_text = payload.get('idea') or payload.get('description')
        category = payload.get('category')

    result = analyze_idea(
        idea_text,
        category,
        audio_bytes=audio_bytes,
        audio_filename=audio_filename,
        llm_override=_extract_llm_override(),
    )
    return jsonify(result)


@idea_bp.route('/chat', methods=['POST'])
def chat():
    payload = request.get_json() or {}
    result = chat_with_copilot(payload, llm_override=_extract_llm_override())
    return jsonify(result)


@idea_bp.route('/train-feedback', methods=['POST'])
def train_feedback():
    payload = request.get_json() or {}
    result = record_idea_feedback(payload)
    return jsonify(result)


@idea_bp.route('/datasets', methods=['GET'])
def list_datasets():
    return jsonify(ml_svc.get_datasets_inventory())


@idea_bp.route('/datasets/upload', methods=['POST'])
def upload_dataset():
    try:
        if request.content_type and request.content_type.startswith('multipart/form-data'):
            file = request.files.get('file')
            if not file:
                return jsonify({'error': 'No CSV file provided'}), 400
            name = request.form.get('name') or file.filename
            csv_text = file.read().decode('utf-8', errors='ignore')
        else:
            payload = request.get_json() or {}
            name = payload.get('name') or 'custom_dataset.csv'
            csv_text = payload.get('csv_content') or ''

        if not csv_text.strip():
            return jsonify({'error': 'CSV content is empty'}), 400

        res = ml_svc.save_custom_dataset(name, csv_text)
        return jsonify(res)
    except Exception as exc:
        return jsonify({'error': str(exc)}), 400


@idea_bp.route('/datasets/retrain', methods=['POST'])
def retrain_model():
    try:
        res = ml_svc.retrain_model()
        return jsonify(res)
    except Exception as exc:
        return jsonify({'error': str(exc)}), 500


@idea_bp.route('/llm-config', methods=['GET', 'POST'])
def llm_config():
    if request.method == 'GET':
        return jsonify(ai_svc.get_public_config(_extract_llm_override()))

    payload = request.get_json() or {}
    cfg = ai_svc.save_runtime_config(
        provider=payload.get('provider', 'gemini'),
        api_key=payload.get('api_key', ''),
        model=payload.get('model', ''),
        base_url=payload.get('base_url', ''),
        clear=bool(payload.get('clear', False)),
    )
    return jsonify(cfg)


@idea_bp.route('/llm-test', methods=['POST'])
def llm_test():
    payload = request.get_json() or {}
    ov = _extract_llm_override()
    if payload.get('api_key'):
        ov['api_key'] = payload.get('api_key')
    if payload.get('model'):
        ov['model'] = payload.get('model')
    if payload.get('provider'):
        ov['provider'] = payload.get('provider')
    if payload.get('base_url'):
        ov['base_url'] = payload.get('base_url')
    return jsonify(ai_svc.test_connection(ov))


@idea_bp.route('/history', methods=['GET'])
def history():
    data = get_history()
    return jsonify(data)


@idea_bp.route('/<int:report_id>', methods=['GET'])
def idea_detail(report_id):
    data = get_idea_report(report_id)
    if not data:
        return jsonify({'error': 'Idea report not found'}), 404
    return jsonify(data)
