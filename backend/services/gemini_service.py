import os
import json
import time
import urllib.request
import urllib.error
from dotenv import load_dotenv

# Ensure .env is loaded from backend directory
_backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
load_dotenv(os.path.join(_backend_dir, '.env'))

RUNTIME_CONFIG_PATH = os.path.join(_backend_dir, 'data', 'runtime_llm_config.json')

try:
    import google.generativeai as genai
except ImportError:
    genai = None

DEFAULT_GEMINI_MODEL = os.environ.get('GEMINI_MODEL', 'gemini-3.5-flash-lite')
DEFAULT_OPENAI_MODEL = os.environ.get('OPENAI_MODEL', 'gpt-4o-mini')


def _mask_key(key):
    if not key or len(key) < 8:
        return '****' if key else ''
    return f"{key[:4]}••••{key[-4:]}"


class GeminiService:
    def __init__(self, api_key=None, model_name=None):
        self.env_gemini_key = os.environ.get('GEMINI_API_KEY', '')
        self.env_openai_key = os.environ.get('OPENAI_API_KEY', '')
        self.default_model = model_name or DEFAULT_GEMINI_MODEL
        self.override_key = api_key
        self._runtime_cfg = self._load_runtime_config()

    def _load_runtime_config(self):
        if os.path.exists(RUNTIME_CONFIG_PATH):
            try:
                with open(RUNTIME_CONFIG_PATH, 'r', encoding='utf-8') as f:
                    return json.load(f) or {}
            except Exception:
                return {}
        return {}

    def save_runtime_config(self, provider='gemini', api_key='', model='', base_url='', clear=False):
        os.makedirs(os.path.dirname(RUNTIME_CONFIG_PATH), exist_ok=True)
        if clear:
            if os.path.exists(RUNTIME_CONFIG_PATH):
                os.remove(RUNTIME_CONFIG_PATH)
            self._runtime_cfg = {}
            return self.get_public_config()

        existing = self._load_runtime_config()
        new_cfg = {
            'provider': (provider or existing.get('provider') or 'gemini').lower(),
            'api_key': api_key.strip() if api_key and api_key.strip() else existing.get('api_key', ''),
            'model': (model or existing.get('model') or '').strip(),
            'base_url': (base_url or existing.get('base_url') or '').strip(),
        }
        if not new_cfg['model']:
            new_cfg['model'] = DEFAULT_OPENAI_MODEL if new_cfg['provider'] == 'openai' else DEFAULT_GEMINI_MODEL

        with open(RUNTIME_CONFIG_PATH, 'w', encoding='utf-8') as f:
            json.dump(new_cfg, f, indent=2)
        self._runtime_cfg = new_cfg
        return self.get_public_config()

    def resolve_credentials(self, req_override=None):
        """Resolve effective (provider, api_key, model, base_url, source)."""
        ov = req_override or {}
        if ov.get('api_key'):
            provider = (ov.get('provider') or ('openai' if ov['api_key'].startswith('sk-') else 'gemini')).lower()
            model = ov.get('model') or (DEFAULT_OPENAI_MODEL if provider == 'openai' else DEFAULT_GEMINI_MODEL)
            return provider, ov['api_key'].strip(), model.strip(), (ov.get('base_url') or '').strip(), 'request'

        rt = self._load_runtime_config()
        if rt.get('api_key'):
            provider = (rt.get('provider') or ('openai' if rt['api_key'].startswith('sk-') else 'gemini')).lower()
            model = ov.get('model') or rt.get('model') or (DEFAULT_OPENAI_MODEL if provider == 'openai' else DEFAULT_GEMINI_MODEL)
            return provider, rt['api_key'].strip(), model.strip(), rt.get('base_url', '').strip(), 'custom'

        if self.override_key:
            return 'gemini', self.override_key.strip(), self.default_model, '', 'init'

        if self.env_gemini_key:
            return 'gemini', self.env_gemini_key.strip(), self.default_model, '', 'env'

        if self.env_openai_key:
            provider = 'openai' if self.env_openai_key.startswith('sk-') else 'gemini'
            model = DEFAULT_OPENAI_MODEL if provider == 'openai' else self.default_model
            return provider, self.env_openai_key.strip(), model, '', 'env'

        return 'gemini', '', self.default_model, '', 'none'

    def get_public_config(self, req_override=None):
        provider, api_key, model, base_url, source = self.resolve_credentials(req_override)
        return {
            'configured': bool(api_key),
            'provider': provider,
            'model': model,
            'base_url': base_url,
            'source': source,
            'masked_key': _mask_key(api_key),
        }

    def _call_llm(self, system_instruction, user_prompt, json_mode=False, req_override=None):
        """Execute LLM request via Google Gemini or OpenAI-compatible REST endpoint."""
        provider, api_key, model, base_url, source = self.resolve_credentials(req_override)
        if not api_key:
            return None, {'mode': 'dataset_ml_fallback', 'provider': provider, 'model': model, 'source': source, 'error': 'No API key configured'}

        if provider in ('openai', 'openai_compatible'):
            endpoint = (base_url.rstrip('/') if base_url else 'https://api.openai.com/v1') + '/chat/completions'
            payload = {
                'model': model or DEFAULT_OPENAI_MODEL,
                'messages': [
                    {'role': 'system', 'content': system_instruction},
                    {'role': 'user', 'content': user_prompt},
                ],
                'temperature': 0.4,
            }
            if json_mode:
                payload['response_format'] = {'type': 'json_object'}
            req = urllib.request.Request(
                endpoint,
                data=json.dumps(payload).encode('utf-8'),
                headers={
                    'Content-Type': 'application/json',
                    'Authorization': f'Bearer {api_key}',
                },
                method='POST',
            )
            try:
                with urllib.request.urlopen(req, timeout=30) as resp:
                    body = json.loads(resp.read().decode('utf-8'))
                    text = body['choices'][0]['message']['content'].strip()
                    return text, {'mode': 'live_llm', 'provider': provider, 'model': model, 'source': source}
            except Exception as e:
                return None, {'mode': 'dataset_ml_fallback', 'provider': provider, 'model': model, 'source': source, 'error': str(e)}

        # Google Gemini provider
        if not genai:
            return None, {'mode': 'dataset_ml_fallback', 'provider': 'gemini', 'model': model, 'source': source, 'error': 'google-generativeai not installed'}

        try:
            genai.configure(api_key=api_key)
            gen_cfg = {'response_mime_type': 'application/json'} if json_mode else None
            gm = genai.GenerativeModel(model, system_instruction=system_instruction, generation_config=gen_cfg)
            response = gm.generate_content(user_prompt)
            return response.text.strip(), {'mode': 'live_llm', 'provider': 'gemini', 'model': model, 'source': source}
        except Exception as e:
            return None, {'mode': 'dataset_ml_fallback', 'provider': 'gemini', 'model': model, 'source': source, 'error': str(e)}

    def test_connection(self, req_override=None):
        start = time.time()
        text, meta = self._call_llm(
            'You are a connectivity probe. Reply with one short sentence confirming readiness.',
            'Confirm IdeaScope LLM connection is active.',
            json_mode=False,
            req_override=req_override,
        )
        latency_ms = int((time.time() - start) * 1000)
        return {
            'ok': bool(text),
            'provider': meta.get('provider'),
            'model': meta.get('model'),
            'source': meta.get('source'),
            'latency_ms': latency_ms,
            'reply_preview': text[:160] if text else '',
            'error': meta.get('error', ''),
        }

    def generate_expansion(self, idea_text, prompt=None, ml_context=None, req_override=None):
        """Expand a business idea using configured LLM grounded in dataset benchmarks."""
        ml_snippet = ''
        if ml_context:
            ml_snippet = (
                f"\nTrained ML Cohort Context ({ml_context.get('model_info', {}).get('dataset_records', 66368)} startups): "
                f"Matched Sector={ml_context.get('matched_sector')}, "
                f"ML Success Probability={ml_context.get('ml_success_probability')}%, "
                f"Sector Success Rate={ml_context.get('sector_success_rate')}%, "
                f"Median Sector Funding=${ml_context.get('sector_quartiles', {}).get('median', 350000)}."
            )
        text, _ = self._call_llm(
            (
                "You are an expert startup advisor. Analyze the business idea grounded in the provided ML dataset benchmarks and provide: "
                "1) Market analysis, 2) Key strengths, 3) Potential risks, 4) Actionable execution roadmap. Be concise and data-driven."
            ),
            f"Analyze this startup idea: {idea_text}{ml_snippet}",
            json_mode=False,
            req_override=req_override,
        )
        return text if text else self._fallback_expansion(idea_text)

    def generate_detailed_analysis(self, idea_text, ml_context=None, req_override=None):
        """Return structured JSON analysis for the idea using configured LLM."""
        ml_snippet = ''
        if ml_context:
            ml_snippet = (
                f"\nDataset ML Benchmarks: Sector={ml_context.get('matched_sector')}, "
                f"ML Success Prob={ml_context.get('ml_success_probability')}%, "
                f"Sample Size={ml_context.get('sector_sample_size')}."
            )
        raw, meta = self._call_llm(
            (
                "You are an expert startup evaluator. Return ONLY valid JSON with these keys: "
                "innovation (0-100 integer), market_demand (0-100 integer), scalability (0-100 integer), "
                "risk_level (Low/Medium/High string), competitive_advantage (string), "
                "target_audience (string), monetization (string), "
                "strengths (array of strings), weaknesses (array of strings), "
                "recommendations (array of strings), "
                "summary (a 2-3 sentence executive summary of the idea's potential), "
                "refined_idea (if the idea is vague, suggest a clearer version; otherwise repeat original), "
                "idea_clarity (Low/Medium/High). No markdown — just JSON."
            ),
            f"Evaluate: {idea_text}{ml_snippet}",
            json_mode=True,
            req_override=req_override,
        )
        if raw:
            try:
                if raw.startswith("```"):
                    raw = raw.split("\n", 1)[-1].rsplit("```", 1)[0]
                parsed = json.loads(raw)
                parsed['_llm_meta'] = meta
                return parsed
            except Exception:
                pass
        fallback = self._fallback_detailed(idea_text)
        fallback['_llm_meta'] = meta
        return fallback

    def generate_summary(self, idea_text, score, idea_quality, detected_sector, detailed, req_override=None):
        """Generate an executive summary combining all analysis data."""
        text, _ = self._call_llm(
            "Write a 2-3 sentence executive summary of this startup idea analysis. Mention the overall score, sector, and key insight.",
            f"Idea: {idea_text}\nScore: {score}/10\nSector: {detected_sector}\nQuality: {idea_quality}",
            json_mode=False,
            req_override=req_override,
        )
        return text if text else self._fallback_summary(idea_text, score, idea_quality, detected_sector, detailed)

    def audit_and_verify_analysis(self, idea_text, ml_prediction, score_data, detailed, req_override=None):
        """Cross-verify ML statistical predictions with qualitative feasibility using configured LLM."""
        prompt = (
            f"Startup Idea: {idea_text}\n"
            f"Overall Heuristic Score: {score_data.get('score', 5.0)}/10\n"
            f"ML Predicted Success Probability: {ml_prediction.get('ml_success_probability', 50.0)}%\n"
            f"ML Risk Index: {ml_prediction.get('risk_index', 'Moderate')}\n"
            f"ML Matched Sector: {ml_prediction.get('matched_sector', 'General')} "
            f"(Historical Sector Success Rate: {ml_prediction.get('sector_success_rate', 50)}%, "
            f"Cohort Size: {ml_prediction.get('sector_sample_size', 1000)})\n"
            f"Innovation: {detailed.get('innovation', 60)}/100, Market Demand: {detailed.get('market_demand', 60)}/100, Scalability: {detailed.get('scalability', 60)}/100\n"
            f"Strengths: {', '.join(detailed.get('strengths', [])[:3])}\n"
            f"Weaknesses: {', '.join(detailed.get('weaknesses', [])[:3])}\n"
            "Audit this idea and return JSON."
        )
        raw, meta = self._call_llm(
            (
                "You are a Chief Investment Auditor & AI Verification Officer. Cross-verify the trained ML model's statistical predictions "
                "against the qualitative reality of the startup idea. Return ONLY valid JSON with: "
                "audit_verdict (string), accuracy_confidence (0-100 integer), statistical_alignment ('High'|'Moderate'|'Low'), "
                "audit_summary (2-3 sentences), reconciliation_notes (array of 3 strings), actionable_enhancements (array of 3 strings)."
            ),
            prompt,
            json_mode=True,
            req_override=req_override,
        )
        if raw:
            try:
                if raw.startswith("```"):
                    raw = raw.split("\n", 1)[-1].rsplit("```", 1)[0]
                parsed = json.loads(raw)
                parsed['_llm_meta'] = meta
                return parsed
            except Exception:
                pass
        fallback = self._fallback_audit(idea_text, ml_prediction, score_data)
        fallback['_llm_meta'] = meta
        return fallback

    def chat_about_idea(self, idea_context, message_history, user_message, req_override=None):
        """Conversational chat grounded in stored datasets, ML prediction, and configured LLM key."""
        comps = idea_context.get('historical_comparables') or {}
        succ_names = ', '.join([c.get('name', '') for c in comps.get('success', [])[:3] if c.get('name')])
        caut_names = ', '.join([c.get('name', '') for c in comps.get('cautionary', [])[:2] if c.get('name')])

        system_prompt = (
            "You are IdeaScope Copilot, an AI startup strategist grounded in the user's trained ML datasets and market benchmarks.\n"
            f"- Idea Title/Description: {idea_context.get('idea_text')}\n"
            f"- Overall 7D Score: {idea_context.get('score')}/10\n"
            f"- Trained ML Success Probability: {idea_context.get('ml_success_probability')}%\n"
            f"- Matched Sector: {idea_context.get('sector')} "
            f"(Cohort Success Rate: {idea_context.get('sector_success_rate', 'N/A')}%, "
            f"Cohort Sample: {idea_context.get('sector_sample_size', 'N/A')} startups)\n"
            f"- Median Sector Funding: ${idea_context.get('median_funding', 'N/A')}\n"
            f"- Funded Comparables: {succ_names or 'N/A'} | Closed Comparables: {caut_names or 'N/A'}\n"
            f"- Innovation: {idea_context.get('innovation')}/100, Market Demand: {idea_context.get('market_demand')}/100\n"
            f"- Key Strengths: {idea_context.get('strengths')}\n"
            f"- Key Risks: {idea_context.get('weaknesses')}\n\n"
            "Answer with concise, practical, data-backed venture guidance referencing these metrics and dataset precedents."
        )

        formatted_prompt = ""
        if message_history:
            formatted_prompt += "Previous conversation:\n"
            for msg in message_history[-6:]:
                role = "Founder" if msg.get('sender') == 'user' else "Copilot"
                formatted_prompt += f"{role}: {msg.get('text')}\n"
            formatted_prompt += "\n"
        formatted_prompt += f"Founder: {user_message}\nCopilot:"

        text, meta = self._call_llm(system_prompt, formatted_prompt, json_mode=False, req_override=req_override)
        if text:
            return {'reply': text, 'llm_meta': meta}

        # Data-grounded fallback using the trained ML cohort & comparables so user still gets useful dataset answers
        prob = idea_context.get('ml_success_probability', 55)
        sector = idea_context.get('sector', 'General')
        score = idea_context.get('score', 5.0)
        med = idea_context.get('median_funding', 350000)
        fallback_reply = (
            f"Data-Backed Summary (Standard Mode — connect your AI key in AI Key Setup for live advisor answers):\n\n"
            f"• **Current Assessment**: '{idea_context.get('idea_text', 'Your idea')}' scored **{score}/10** with a **{prob}%** success outlook in the **{sector}** sector.\n"
            f"• **Typical Funding**: Similar startups in {sector} raised a median of **${med:,}**.\n"
            f"• **Similar Companies**: Successful peers include {succ_names or 'leading startups in this space'}; watch out for early pitfalls seen in closed peers ({caut_names or 'early cash burn and slow customer adoption'}).\n"
            f"• **Next Step**: Focus on proving early customer demand and clear unit pricing before scaling."
        )
        return {'reply': fallback_reply, 'llm_meta': meta}

    @staticmethod
    def _fallback_audit(idea_text, ml_prediction, score_data):
        prob = ml_prediction.get('ml_success_probability', 50.0)
        verdict = 'Verified & Balanced' if prob >= 50 else 'Cautionary Viability'
        return {
            'audit_verdict': verdict,
            'accuracy_confidence': 82,
            'statistical_alignment': 'Moderate',
            'audit_summary': (
                f"The trained ML cohort predicts a {prob}% success likelihood for {ml_prediction.get('matched_sector', 'this sector')}. "
                f"Qualitative scoring ({score_data.get('score', 5.0)}/10) confirms core feasibility with disciplined GTM execution required."
            ),
            'reconciliation_notes': [
                f"Historical sample of {ml_prediction.get('sector_sample_size', 1500)} sector startups shows early execution determines survival.",
                "Differentiating distribution and unit margins materially improves funding odds.",
                "Capital efficiency in the first 6 months drives milestone progression.",
            ],
            'actionable_enhancements': [
                "Validate willingness to pay with a focused pilot cohort before full engineering buildout.",
                "Quantify CAC, payback period, and target audience wedge.",
                "Align MVP milestones with the sector median funding trajectory.",
            ]
        }

    @staticmethod
    def _fallback_summary(idea_text, score, idea_quality, detected_sector, detailed):
        words = idea_text.split()
        idea_name = ' '.join(words[:6]).rstrip('.,!?') + ('...' if len(words) > 6 else '')
        if score >= 8:
            verdict = 'shows strong potential with solid market alignment and innovation signals'
        elif score >= 6:
            verdict = 'demonstrates solid potential with room for strategic refinement'
        elif score >= 4:
            verdict = 'has moderate potential and needs sharper market/execution detail'
        else:
            verdict = 'is at an early concept stage and benefits from deeper specification'
        return f'Your idea "{idea_name}" scored {score}/10 and {verdict} in the {detected_sector} sector.'

    @staticmethod
    def _fallback_expansion(idea_text):
        words = idea_text.lower().split()
        word_count = len(words)
        domains = {
            'food': 'food & delivery', 'health': 'healthcare', 'finance': 'fintech',
            'education': 'edtech', 'ai': 'artificial intelligence', 'app': 'mobile application',
            'e-commerce': 'e-commerce', 'shop': 'retail', 'fitness': 'health & fitness',
            'gym': 'fitness & wellness SaaS', 'social': 'social media', 'game': 'gaming',
            'travel': 'travel tech', 'real': 'real estate', 'farm': 'agriculture',
            'green': 'sustainability', 'crypto': 'cryptocurrency', 'blockchain': 'blockchain',
            'delivery': 'logistics',
        }
        detected_domain = 'technology'
        for word in words:
            if word in domains:
                detected_domain = domains[word]
                break

        return (
            f"Market Analysis: This {detected_domain} concept ({word_count} words) targets an active segment where "
            f"clear distribution and recurring monetization are key differentiators.\n\n"
            f"Next Steps:\n"
            f"1) Validate core pain point with 10+ target customers.\n"
            f"2) Build a lean MVP focused on the primary workflow.\n"
            f"3) Track retention, CAC, and unit economics from day one."
        )

    @staticmethod
    def _fallback_detailed(idea_text):
        import hashlib
        h = int(hashlib.md5(idea_text.encode()).hexdigest(), 16)
        words = idea_text.lower().split()
        word_count = len(words)

        has_tech = bool(set(words) & {'ai', 'ml', 'blockchain', 'iot', 'automation', 'algorithm', 'smart', 'neural', 'data', 'saas', 'platform'})
        has_market = bool(set(words) & {'market', 'customer', 'revenue', 'growth', 'scale', 'platform', 'saas', 'b2b', 'subscription', 'training'})

        base_inn = 42 if word_count < 10 else 56
        base_demand = 40 if word_count < 10 else 54
        base_scale = 35 if word_count < 10 else 50

        innovation_val = min(base_inn + (h % 28) + (14 if has_tech else 0), 100)
        demand_val = min(base_demand + (h % 30) + (14 if has_market else 0), 100)
        scale_val = min(base_scale + (h % 32) + (10 if has_tech else 0), 100)

        risk = 'High' if word_count < 10 else ('Medium' if word_count < 30 else ['Low', 'Medium', 'Medium'][h % 3])
        clarity = 'Low' if word_count < 8 else ('Medium' if word_count < 30 else 'High')
        refined = (
            f"{idea_text.strip().rstrip('.')}. Define the target user segment, recurring pricing model, and initial GTM channel."
            if word_count < 15 else idea_text
        )

        return {
            "innovation": innovation_val,
            "market_demand": demand_val,
            "scalability": scale_val,
            "risk_level": risk,
            "competitive_advantage": "Focused workflow execution and domain specialization",
            "target_audience": "Early adopters and niche operators in the target vertical",
            "monetization": "Recurring subscription or usage-based SaaS pricing",
            "strengths": [
                "Clear core concept with fast MVP validation potential",
                "Scalable digital distribution path",
                "Adaptable to early user discovery feedback",
            ],
            "weaknesses": [
                "Needs sharper differentiation and quantified unit economics",
                "Early-stage customer acquisition validation required",
                "Competitive positioning requires defined wedge",
            ],
            "recommendations": [
                "Interview 10–15 target users to validate willingness to pay",
                "Ship a scoped MVP focusing on one high-frequency problem",
                "Define pricing tiers and core retention KPIs before scaling",
            ],
            "summary": f"Concept shows {'strong' if innovation_val > 70 else 'moderate'} innovation and {'promising' if demand_val > 60 else 'developing'} demand signals.",
            "refined_idea": refined,
            "idea_clarity": clarity,
        }
