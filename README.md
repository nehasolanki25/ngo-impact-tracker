# NGO Impact Tracker – Programme Progress Dashboard

A responsive React + Vite prototype for the imaginary Udaan Education
Foundation and its free education and reading programme in Pune, Maharashtra.

> **Fictional sample data:** The 200 student records, session logs, attendance
> and reading assessments are generated examples. They do not describe real
> children or demonstrate real-world impact. Missing assessment values are
> intentionally left blank and are never treated as zero.

## Run locally

```sh
npm install
npm run dev
```

## Features

- **Overview:** enrolment and activity KPIs, monthly attendance and paired
  reading-score charts, recent sessions and a downloadable summary report.
- **Reach:** searchable 200-record sample roster, status/location filters,
  enrolment summaries and CSV export.
- **Activities:** add, edit and delete sessions; filter by month/status; and
  export the visible session list.
- **Outcomes:** compare initial/latest reading scores, identify missing data,
  search/filter student assessments and export records without filling blanks.
- **AI Insights:** local rule-based checks for low attendance, attendance gaps,
  score trends and missing assessments. No AI API is connected.
- **Persistence:** session changes are stored in browser `localStorage`.

The app is a frontend-only prototype with no authentication, backend, or
server-side backup. Do not enter real student or sensitive personal data.

## Project structure

```text
src/
  App.jsx                         Section navigation and lazy page loading.
  App.css                         Dashboard, page, table and responsive styles.
  index.css                       Global typography and Warm Earthy theme tokens.
  main.jsx                        React entry point and provider setup.
  components/
    ProgramDataProvider.jsx       Loads and persists app data in localStorage.
    layout/
      DashboardLayout.jsx         Shared sidebar, topbar and content frame.
      Sidebar.jsx                 Navigation for all five sections.
      Topbar.jsx                  Organisation, programme, location and sample label.
    ui/
      ActivityFeed.jsx            Reusable recent-session list.
      ChartCard.jsx               Shared chart panel.
      SampleNotice.jsx            Fictional-data disclosure.
      SectionHeader.jsx           Shared page heading and actions.
      StatCard.jsx                Reusable KPI card.
  contexts/
    programDataContext.js         Shared data context.
  data/
    sampleData.js                 Deterministic fictional students, sessions and assessments.
  hooks/
    useProgramData.js             Access to shared programme data.
  pages/
    Overview.jsx                  Live summary and charts.
    Reach.jsx                     Student directory, filters and export.
    Activities.jsx                Session management and filters.
    Outcomes.jsx                  Assessment comparison and missing-data review.
    AIInsights.jsx                Transparent rule-based recommendations.
  utils/
    csv.js                        CSV download helper.
    metrics.js                    Shared attendance, assessment and insight calculations.
```

All charts and summaries derive from the same local sample records. Changes
made to sessions persist in the current browser only.
