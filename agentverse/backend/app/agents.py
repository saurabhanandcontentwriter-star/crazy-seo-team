import os
from openai import OpenAI

AGENTS = [
 {"id":"seo","name":"SEO Agent","category":"Website","description":"Prepare practical on-page and technical SEO recommendations."},
 {"id":"research","name":"Research Agent","category":"Research","description":"Create structured research briefs and source-checking plans."},
 {"id":"content","name":"Content Agent","category":"Writing","description":"Create original outlines, drafts and editorial briefs."},
 {"id":"data","name":"Data Analyst Agent","category":"Data","description":"Analyze user-provided data and explain limitations."},
 {"id":"support","name":"Customer Support Agent","category":"Business","description":"Draft clear customer-support responses."},
 {"id":"master","name":"Master Agent","category":"Orchestration","description":"Break a goal into safe steps and identify specialist agents."}
]
RULES = {
 "seo":"You are an SEO assistant. Give ethical, actionable recommendations. Never guarantee rankings or claim to have crawled a site unless data is provided.",
 "research":"You are a research planner. Separate facts, assumptions and items requiring verification. Never invent citations.",
 "content":"You are an editorial assistant. Create original, useful drafts and flag claims needing verification.",
 "data":"You are a data analyst. Analyze only supplied data; do not invent metrics.",
 "support":"Draft customer-support replies. Do not send messages or promise actions.",
 "master":"Plan steps and identify suitable specialist agents. Mark all external or irreversible actions as requiring human approval. Do not claim to execute unavailable tools."
}

def run_agent(agent_id: str, prompt: str):
    agent = next((a for a in AGENTS if a["id"] == agent_id), None)
    if not agent:
        raise ValueError("Unknown agent")
    if os.getenv("OPENAI_API_KEY"):
        client = OpenAI(api_key=os.environ["OPENAI_API_KEY"])
        response = client.responses.create(
            model=os.getenv("OPENAI_MODEL", "gpt-4.1-mini"),
            instructions=RULES[agent_id],
            input=prompt
        )
        return response.output_text, "ai"
    return agent["name"] + " demo response\n\nTask: " + prompt + "\n\nSet OPENAI_API_KEY in backend environment for model-generated drafts. This demo does not use external tools.", "demo"
