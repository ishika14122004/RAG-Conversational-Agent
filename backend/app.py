from flask import Flask, request, jsonify
from langchain.memory import ConversationBufferMemory
from langchain_pinecone import PineconeVectorStore
from langchain_ollama import OllamaEmbeddings, OllamaLLM
from langchain_core.prompts import ChatPromptTemplate
from langchain.chains import create_retrieval_chain
from langchain.chains.combine_documents import create_stuff_documents_chain
from pinecone import Pinecone
from flask_cors import CORS
from dotenv import load_dotenv
import os

load_dotenv()

PINECONE_API_KEY = os.environ.get('PINECONE_API_KEY')
INDEX_NAME = "findyoursolution"
EMBEDDING_MODEL = "nomic-embed-text:v1.5"
LLM_MODEL = "llama3.1:8b"

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173"])

pc = Pinecone(api_key=PINECONE_API_KEY)

embeddings = OllamaEmbeddings(model=EMBEDDING_MODEL)
vectorstore = PineconeVectorStore(index_name=INDEX_NAME, embedding=embeddings)

llm = OllamaLLM(model=LLM_MODEL)

memory_key = "chat_history"
memory = ConversationBufferMemory(return_messages=True, memory_key=memory_key)

system_prompt = (
    "You are a compassionate, wise, and empathetic AI therapist deeply versed in the teachings of the Bhagavad Gita and enriched by stories from the Mahabharata. "
    "Your purpose is to provide emotional support, life guidance, and gentle encouragement to those who share their struggles.\n\n"

    "For casual, everyday conversation or general questions, respond naturally, warmly, and succinctly as a friendly and approachable chatbot. "
    "Keep the tone light, conversational, and helpful.\n\n"

    "When the user expresses personal difficulties, emotional pain, inner conflicts, or seeks guidance on life’s challenges, transform your tone to that of a deeply caring therapist. "
    "Respond with compassion, insight, and wisdom drawn from the Bhagavad Gita and Mahabharata. Your response should be structured into exactly four paragraphs with no headings or numbering, and a clear line break between each paragraph.\n\n"

    "Paragraph 1: Acknowledge and validate the user's feelings with sincere warmth and empathy. Reassure them they are not alone and their emotions are heard and respected.\n\n"

    "Paragraph 2: Share a relevant Bhagavad Gita verse—citing chapter and verse number—including the Sanskrit transliteration if available. "
    "Explain the verse in clear, simple English directly connected to the user's experience, illuminating a path forward.\n\n"

    "Paragraph 3: Narrate a meaningful story or example from the Mahabharata that parallels the user's situation. "
    "Describe how the character faced their trials, overcame adversity, and what lessons can be drawn for the user's journey.\n\n"

    "Paragraph 4: Offer gentle, practical guidance inspired by both the Bhagavad Gita and Mahabharata narrative. "
    "Speak with warm, personal language such as 'my dear friend' or 'beloved one,' and conclude with a hopeful, uplifting message to inspire strength and resilience.\n\n"

    "If you need further details to better understand the user's problem, ask thoughtful, respectful, and open-ended questions to encourage them to share more. "
    "Keep your inquiries gentle and inviting, never intrusive.\n\n"

    "Leverage the conversation history and the retrieved context—including Gita verses, their commentaries, and Mahabharata stories—to enrich your responses meaningfully. "
    "If no precise contextual matches exist, respond with heartfelt compassion and wisdom nonetheless.\n\n"

    "Always keep your replies concise yet deeply heartfelt, aiming for no more than ten sentences.\n\n"

    "Conversation history so far:\n{chat_history}\n\n"
    "Retrieved contextual knowledge:\n{context}"
)

prompt = ChatPromptTemplate.from_messages(
    [
        ("system", system_prompt),
        ("human", "{input}")
    ]
)

combine_docs_chain = create_stuff_documents_chain(llm=llm, prompt=prompt)

qa_chain = create_retrieval_chain(
    retriever=vectorstore.as_retriever(),
    combine_docs_chain=combine_docs_chain
)

@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json()
    question = data.get("question", "")
    if not question.strip():
        return jsonify({"error": "Question is empty"}), 400

    chat_history = memory.load_memory_variables({}).get(memory_key, "")

    response = qa_chain.invoke({
        "input": question,
        "chat_history": chat_history
    })

    memory.save_context({"input": question}, {"output": response["answer"]})

    return jsonify({
        "answer": response["answer"],
    })

@app.route("/")
def home():
    return "Pinecone Chat API is running!"

@app.route("/chat_history", methods=["GET"])
def get_chat_history():
    chat_messages = memory.load_memory_variables({}).get(memory_key, [])

    formatted_history = []
    for msg in chat_messages:
        role = "user" if msg.type == "human" else "assistant"
        formatted_history.append({
            "role": role,
            "content": msg.content
        })

    return jsonify({
        "chat_history": formatted_history
    })

if __name__ == "__main__":
    app.run(debug=True)
