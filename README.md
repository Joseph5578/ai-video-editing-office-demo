# AI Video Editing Office

## Public website

The public GitHub Pages build is a no-cost, static 3D studio preview. It provides browser video import and basic timeline tools. Its task button copies a written brief for manual use in an AI app; it cannot call Codex installed on a visitor's computer. The public build does not fake AI work.

## Windows app with local Codex CLI

Download this repository as a ZIP, extract it, and run `windows-app/start.bat`. The app opens at `http://127.0.0.1:4173`. It requires Node.js, an already installed and signed-in Codex CLI, an internet connection for the pinned Three.js module, and browser WebGL support. It does not ask for API keys or send video files to Codex.

When a task is submitted, Director Dog asks Codex for a text-only plan. The plan appears for approval. After approval, the selected teammates run their steps one by one through the local Codex CLI. The current CLI process can be stopped, and remaining steps are skipped.

## 3D office

The real-time isometric office, furniture, devices, plants, partitions, and rounded dog agents are WebGL 3D meshes. Dogs wander while idle, can be picked up with the mouse, gather at the meeting table, and move to workstations according to task state. Labels show their actual state.

## Source files

- `index.html`, `app.js`, `styles.css`, `office-3d.css`, `office3d.js`, and `office-controller.js`: public site.
- `windows-app/`: local Windows application and launcher.

