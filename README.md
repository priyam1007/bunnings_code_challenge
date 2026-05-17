# bunnings_coding
Submission for the Bunnings "Sizzling Hot Products" take-home assignment.

## Quick Summary
- Stack: Node.js + Express backend, React frontend, Postman for API verification
- Assumptions: the assignment date is `23/04/2026`, and the supplied JSON files are the source of truth
- API: `GET /api/sizzling-hot/results`
- Run backend: `cd backend && npm install && npm start`
- Run frontend: `cd frontend && npm install && npm run dev`
- Postman: import `postman/bunnings_coding.postman_collection.json` and run the included request
- Folder structure: `Inputs/` sample data, `backend/` API and aggregation logic, `frontend/` React viewer, `postman/` API checks, `docs/` interview notes

## Overview
This repository includes a small full-stack solution:

- A Node.js + Express backend that reads the provided JSON input and calculates daily winners along with the 3-day winner.

- A React frontend that displays the same API results in a simple interface.

- A Postman collection with response checks for the backend endpoint.

- Automated backend tests that cover all business rules and expected sample outputs.

## Why this stack
The task required a React frontend and a backend service.
I chose React for the user interface and Node.js for the API layer because the main focus is on data transformation, not on framework-specific logic. The backend is kept simple at the HTTP layer, with the aggregation logic in a separate service module. This makes it easier to test, update, or even port to .NET in the future if needed.

## Architecture
- `backend/services/sizzlingHotService.js` holds the main logic for data aggregation.

- `backend/controllers/sizzlingHotController.js` keeps the request handling simple.

- `frontend/src/services/` separates API calls from the user interface.

- `frontend/src/App.jsx` displays the results and includes local loading and error states.

This structure ensures that the business logic remains separate from the transport and presentation layers.

## Business Rules Implemented
The service follows these assignment rules:

- Each product is counted once for every completed order, no matter how many units are sold.

- If the same customer buys the same product more than once on the same day, it is still only counted once.

- If an order is cancelled, the corresponding completed sale is removed from the total count.

- In case of a tie, products are sorted alphabetically by name to decide the winner.

- The 3-day winner is determined using the adjusted counts based on these business rules.


## Assumptions and Constraints
- The assignment date is set to `23/04/2026`, as specified in the brief.

- The sample files located in `Inputs/tht-sizzling-hot-products/inputs` are considered the official source of data.

- The backend reads JSON files directly from the local system instead of a database because the task is based on files and has a time limit.

- The frontend is only for viewing; all business logic is handled in the backend service layer.

- CORS is enabled for local development to simplify the demo setup.

## API

### `GET /api/sizzling-hot/results`

Returns:

```json
{
  "dailyResults": [
    {
      "date": "21/04/2026",
      "topProduct": {
        "id": "P2",
        "name": "Ezy Storage 37L Flexi Laundry Basket - White",
        "count": 1
      }
    }
  ],
  "period": {
    "range": "21/04/2026 - 23/04/2026",
    "topProduct": {
      "id": "P2",
      "name": "Ezy Storage 37L Flexi Laundry Basket - White",
      "count": 2
    }
  }
}
```

## Getting Started

### Backend

```bash
cd backend
npm install
npm start
```

The backend runs on `http://localhost:5001`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend reads from `http://localhost:5001/api/sizzling-hot/results`.

## Testing

### Automated backend tests

```bash
cd backend
npm test
```

The test suite checks:

- the expected output from the supplied inputs
- deduplication of repeated product entries in an order
- same-customer same-day de-duplication
- cancellation rollbacks
- alphabetical tie-breaking

### Postman collection

Import `postman/bunnings_coding.postman_collection.json` and run the `Sizzling Hot Results` request.

The collection validates:

- HTTP 200 response
- response shape
- the existence of the period winner

## Notes on Implementation

- The backend aggregation is isolated in a pure function so it can be unit tested without HTTP or filesystem concerns.
- The service keeps intermediate maps for daily and period counts to make the business rules explicit and easy to reason about.
- The frontend keeps presentation logic minimal and avoids duplicating any calculation logic.

## Folder Structure

- `Inputs/` - supplied assignment data
- `backend/` - Express API and service logic
- `frontend/` - React viewer
- `postman/` - Postman collection with tests

