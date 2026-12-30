# Node.js Lab Experiments

This repository contains Node.js / backend lab experiments 1–10.

## Requirements
- Node.js and npm
- MongoDB Community Server with `mongosh`, or a MongoDB Atlas connection

## Setup
Open this folder in VS Code and run:

```bash
npm install
```

## Run experiments 1–6
Run one command at a time:

```bash
npm run exp1
npm run exp2
npm run exp3
npm run exp4
npm run exp5
npm run exp6
```

Experiments 3–6 start servers. Open the URLs printed in the terminal:
- Experiment 3: http://localhost:3000
- Experiment 4: http://localhost:4000/graphql
- Experiment 5: http://localhost:5000/students
- Experiment 6: http://localhost:6000

Stop a running server with `Ctrl + C`.

## Run experiments 7–8
Open `mongosh` and run the JavaScript files from this repository:

```bash
mongosh
load("Experiment-7/create-database.js")
load("Experiment-8/student-crud.js")
```

The exact path passed to `load()` depends on the directory from which `mongosh` is started. You can also paste each file's commands directly into `mongosh`.

## Experiment 9 — Student REST API

See [Experiment 9](Experiment-9/README.md) for setup, API requests and tests. It has its own dependency manifest and MongoDB configuration.

## Experiment 10 — GitHub publication

See [Experiment 10](Experiment-10/README.md) for the project structure and GitHub publication workflow.

## GitHub upload
```bash
git init
git add .
git commit -m "Add Node.js lab experiments"
git branch -M main
git remote add origin YOUR_REPOSITORY_URL
git push -u origin main
```
