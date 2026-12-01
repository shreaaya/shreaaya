# CampusFix

A student-facing issue reporting and support dashboard built to demonstrate a practical full-stack workflow.

CampusFix is designed around a familiar problem: students report broken links, login trouble, timetable errors, and other campus-platform issues, while support staff need a clear way to triage, prioritize, and track them.

## Project goals

- Give students a simple form for reporting an issue.
- Let support staff browse, filter, and update reported issues.
- Expose a small REST API with clear request/response contracts.
- Store issue records in a relational database.
- Make validation and error states visible rather than silently swallowing failures.

## Planned stack

- **Frontend:** React + JavaScript
- **Backend:** Go (net/http)
- **Database:** PostgreSQL
- **Tooling:** Git, automated tests, Docker Compose (planned)

## Initial data model

An issue contains an ID, short title, detailed description, category, status, priority, reporter contact, and creation/update timestamps.

## Development status

This repository is being built incrementally. Features will be documented as they are implemented and tested. The project uses synthetic example data only; do not enter real student information.

## Engineering notes

The first milestone is a reliable issue API and database schema. The React interface will then consume that API. Follow-up milestones will add validation, filtering, tests, and local development instructions.

## Why this project exists

CampusFix is a portfolio project focused on the exact kinds of work involved in maintaining a student-facing web application: building React features, writing Go API endpoints, querying SQL data, and investigating reported bugs.

## License

MIT