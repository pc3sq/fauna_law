# Using AI Coding Agents

AI codings agents are used to semi-automate development of Fauna Law. We use a two prong approach, a local setup for simpler smaller coding tasks and a cloud setup for larger coding tasks especially those affecting bigger features and multi-file changes.

Instructions for local and cloud AI coding agents are set up using AGENTS.md files at the root of this monorepo and every subfolder for the backend, frontend, and ai workflows. These AGENT.md files give context for the overall structure of the monorepo and context for each area's scope and responsibilities.

For local AI assisted coding, we use Ollama to run our models and OpenCode as the harness around coding agents for this repo. OpenCode uses http://localhost:11434/v1. 

For cloud asssited coding, TBD.

