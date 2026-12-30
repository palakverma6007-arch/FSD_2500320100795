# Experiment 10 — Publish MongoDB + Express Project to GitHub

**Aim:** Publish the student REST API from Experiment 9 in a clean, documented GitHub repository.

## Project link
[Experiment 9 — Student REST API](../Experiment-9/)

The source contains:
- `server.js`: MongoDB connection and server startup
- `app.js`: Express REST routes and validation
- `student.js`: Mongoose student schema
- `package.json` and `package-lock.json`: dependency manifest and lock
- `README.md`: installation and endpoint guide
- `.gitignore`: excludes node_modules, secrets and logs
- `.env.example`: safe sample configuration
- `test.js`: six database integration tests

## Git workflow

From the local clone of this repository:

```bash
git status
git add NodeJS-Lab-Experiments/Experiment-9 NodeJS-Lab-Experiments/Experiment-10
git commit -m "Add student REST API and publication documentation"
git push origin main
```

For a fresh copy:

```bash
git clone https://github.com/palakverma6007-arch/FSD_2500320100795.git
cd FSD_2500320100795/NodeJS-Lab-Experiments/Experiment-9
npm ci
npm start
```

Configure and start MongoDB first as explained in the Experiment 9 README.

## Checklist
- [x] Express and MongoDB source in Experiment-9
- [x] Setup and API documentation
- [x] Dependency lock and clean source structure
- [x] .gitignore and sample environment configuration
- [x] Separate Experiment-10 documentation

**Note:** Publishing code on GitHub does not deploy a running server.
