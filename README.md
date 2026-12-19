# Athlete Load Performance

Assignment 2: performance profiling and optimization of a data-intensive frontend application.

The application is a React + Redux Toolkit dashboard for monitoring the training load of athletes.
The **Sensor log** page shows about 10,000 multimodal sensor records in one table.

This commit is the **initial (unoptimized) version**: the whole log is rendered into the DOM,
all data processing runs on every render, and the whole application is shipped in one bundle.

```bash
npm install
npm run dev
```

Open http://localhost:5173 and sign in (the demo account is filled in).
