from backend.rag_helper import RAGHelper

PROMPT_TEMPLATE = '''
QUESTION: {question}

CONTEXT:
{context}
'''.strip()

rag_helper = RAGHelper()

