# Project Name: Mini Agent Orchestrator

I create a simple (TypeScript + Express) based app for processing orders through messages.

For testing takes a message like "Cancel order #9921 and email me" and run in sequence.

## API Endpoints for app Mini Agent Orchestrator

- `GET /api/health` — Returns `{ "status": "ok" }` ##generally i used it for testing such that i check my app status health.
- `POST /api/process-request` — Send `{ "message": "your request here" }` and get back a summary with task results. used it for api checking at ui. you can also check for any tools like postman etc

## How to run

extract the folder and setup in your local.
in terminal paste this: npm install for installing the dependencies.
: npm run dev for run the project.

If you want the planner to use OpenAI, set `OPENAI_API_KEY` before running the app.

## My Architecture Choices is typescript and express-js

I used typescript and express-js because it is cutting web and app technologies with the help of express i easily create api and which is lightweigh and faster.

I handle state using a simple in-memory store in agent.state.ts, where I keep track of each task's result by its ID. It's basic but works for this small app.

For async tasks, I run them in waves based on dependencies, using promises so they execute asynchronously without blocking each other. That way, independent tasks can run at the same time.

LLM unreliability is a big issue, so the app still supports a built-in planner by default, but it can now use OpenAI if `OPENAI_API_KEY` is set. This keeps the project flexible: local mock behavior for offline or cheap testing, and real LLM parsing when the key is available.
