# DataPilot
Needs Python 3.10+, Node 18+ and an Anthropic API key (console.anthropic.com).

## Backend
    cd backend
    python -m venv .venv
    source .venv/bin/activate        # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    export ANTHROPIC_API_KEY=your_key   # PowerShell: $env:ANTHROPIC_API_KEY="your_key"
    uvicorn main:app --reload

## Frontend (second terminal)
    cd frontend
    npm install
    npm run dev

Open http://localhost:5173.

Summaries and questions send column names, statistics and query results to the API, and are billed to your key.
For local use: there is no login, and uploaded data is held in memory until restart.
