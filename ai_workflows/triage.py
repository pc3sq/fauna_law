import os
from google import genai

decision_client = genai.Client(
    api_key=os.environ.get("GEMINI_HACKATHON_API_KEY"),
    http_options={"api_version": "v1beta"},
)


# TODO: Below is the initial implementation of a decision router for an MSA
# agreement only, i.e. returns boolean whether an issue is violated for an MSA.
# Refactor this for a more general-purpose
# triage router for all areas of practice starting with different contract types
# (e.g., SaaS, SOW, NDA, etc.) and other decision playbooks. Create a top level 
# ontology for all contract types and decision playbooks to allow for a single 
# triage router.

# We use the decisions API to run a single-pass triage of the contract text 
# to determine the area of law and what kind of document it is. 
# This is a fast (~200ms) System 1 gate that returns boolean decisions to
# determine which downstream agents to invoke for a more thorough System 2 review.


area_of_law = {
    "rule_01_cap_violation": {
        "type": "noul",
        "instructions": "Does this contract cap Vendor's aggregate liability to LESS than 12 months of total fees (including via a narrowed definition of Fees)?",
    },
    "rule_02_indemnity_capped": {
        "type": "noul",
        "instructions": "Are Vendor's IP infringement or data breach indemnification obligations subject to a general liability cap rather than uncapped or super-capped?",
    },
    "rule_03_slow_breach_notice": {
        "type": "noul",
        "instructions": "Is the security or data breach notification window longer than 48 hours or delayed until after forensic confirmation?",
    },
    "rule_04_url_modification": {
        "type": "noul",
        "instructions": "Can Vendor unilaterally modify binding contract terms via an online URL or hyperlink without a signed written amendment?",
    },
    "rule_05_long_renewal_notice": {
        "type": "noul",
        "instructions": "Does any Order Form or clause require more than 30 days prior notice to prevent auto-renewal?",
    },
    "has_override_complexity": {
        "type": "noul",
        "instructions": "Does the contract contain 'Notwithstanding' clauses, Order of Precedence conflicts, or trailing Exhibits/Schedules that modify earlier sections?",
    },
    "overall_risk_score": {
        "type": "score",
        "criteria": [
            "1: Standard customer-friendly agreement with 12+ month liability cap, uncapped IP/data indemnity, <=48h breach notice, no unilateral URL changes, and <=30d renewal notice.",
            "3: Moderate deviations such as 60-day renewal notice or minor ambiguity in fee definitions.",
            "5: Severe off-market traps including sub-12-month liability caps, capped indemnification, >48h breach windows, or unilateral URL term modifications.",
        ],
        "instructions": "Rate overall customer-side legal risk from 1 (standard/safe) to 5 (severe off-market traps).",
    },
}

document_type = {
    "is_msa": {
        "type": "noul",
        "instructions": "Is this a Master Service Agreement (MSA) or Enterprise SaaS agreement with a Data Processing Addendum (DPA)?",
    },
    "is_sow": {
        "type": "noul",
        "instructions": "Is this a Statement of Work (SOW) or project-specific agreement?",
    },
    "is_nda": {
        "type": "noul",
        "instructions": "Is this a Non-Disclosure Agreement (NDA) or confidentiality agreement?",
    },
    "is_other": {
        "type": "noul",
        "instructions": "Is this a different type of contract not covered by MSA, SOW, or NDA?",
    },
}


async def fast_decision_triage(contract_input: str | bytes, questions: dict) -> dict:
    """
    Runs all 5 playbook checks + structural routing questions in a single ~200ms pass
    with 0 output tokens using gemini-decision-1.
    """

    response = await decision_client.aio.decisions.create(
        model="gemini-decision-1",
        input=contract_input,
        questions=questions,
    )

    results = {}
    escalate_to_agents = False

    for q_key, ans in response.answers.items():
        val = getattr(ans, "answer", getattr(ans, "score", getattr(ans, "value", None)))
        prob = getattr(ans, "probability", 0.0) or 0.0
        conf = getattr(ans, "confidence", 0.0) or 0.0

        results[q_key] = {
            "value": val,
            "probability": round(prob, 3),
            "confidence": round(conf, 3),
        }
        if q_key.startswith("rule_") and (val is True or conf < 0.85):
            escalate_to_agents = True
        if q_key == "has_override_complexity" and val is True:
            escalate_to_agents = True

    return {
        "escalate_to_managed_agents": escalate_to_agents,
        "decisions": results,
    }



import math
import string
from typing import Any
from google import genai
from litellm import completion


def decide_with_probs(
    prompt: str,
    context: str,
    choices: dict[str, str],
    model: str = "gemini/gemini-decision-2",
) -> dict[str, Any]:
    """
    Evaluate closed-set choices across Gemini Decisions API or any logprobs-enabled LLM.

    Args:
        prompt: The decision question.
        context: The input text to evaluate.
        choices: Dict mapping option_id -> description (e.g., {"approve": "Safe", "reject": "Risky"}).
        model: Provider/model identifier (e.g., 'gemini/gemini-decision-2', 'gpt-4.1-mini', 'hosted_vllm/qwen3-8b').

    Returns:
        Dict with 'winner', 'confidence', and normalized 'probabilities' summing to 1.0.
    """
    # Route 1: Native Gemini Decisions API (Zero output tokens, calibrated probabilities)
    if "gemini-decision" in model:
        clean_model = model.split("/")[-1]
        client = genai.Client(http_options={"api_version": "v1beta"})
        res = client.decisions.create(
            model=clean_model,
            input=context,
            questions={
                "decision": {
                    "type": "choice",
                    "instructions": prompt,
                    "criteria": choices,
                }
            },
        )
        ans = res.answers["decision"]
        return {
            "winner": ans.choice,
            "confidence": ans.confidence,
            "probabilities": dict(ans.probabilities),
        }

    # Route 2: OpenAI-compatible logprobs via LiteLLM (1-token classification)
    # Map user keys to single uppercase letters (A, B, C...) to avoid multi-token BPE splits
    keys = list(choices.keys())
    letters = list(string.ascii_uppercase[: len(keys)])
    letter_to_key = dict(zip(letters, keys))

    rubric = "\n".join(
        f"{letter}: {key} - {choices[key]}" for letter, key in letter_to_key.items()
    )

    response = completion(
        model=model,
        temperature=0.0,
        max_tokens=1,
        logprobs=True,
        top_logprobs=min(20, max(5, len(keys) * 2)),
        messages=[
            {
                "role": "system",
                "content": f"Select the best option. Reply with ONLY one letter from {letters}.",
            },
            {
                "role": "user",
                "content": f"Question: {prompt}\n\nOptions:\n{rubric}\n\nContext:\n{context}",
            },
        ],
    )

    top_tokens = response.choices[0].logprobs.content[0].top_logprobs
    raw_probs = {k: 0.0 for k in keys}

    # Sum probabilities across whitespace/case variants (e.g., "A" and " A")
    for item in top_tokens:
        cleaned = item.token.strip().upper()
        if cleaned in letter_to_key:
            raw_probs[letter_to_key[cleaned]] += math.exp(item.logprob)

    # Normalize so probabilities across the valid closed set sum to 1.0
    total = sum(raw_probs.values())
    probs = (
        {k: (v / total if total > 0 else 1.0 / len(keys)) for k, v in raw_probs.items()}
    )
    winner = max(probs, key=probs.get)

    return {
        "winner": winner,
        "confidence": probs[winner],
        "probabilities": probs,
    }
