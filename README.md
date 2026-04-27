# 🚀 Smart Pathfinding Visualizer

## Adaptive Navigation Intelligence System

A futuristic, AI-powered pathfinding simulation platform featuring 13+ advanced algorithms, multi-agent intelligent systems, dynamic environments, predictive traffic analytics, and real-time adaptive routing.

---

## ✨ Features

### 🧠 13+ Pathfinding Algorithms

- **Classical**: BFS, DFS, Dijkstra, A\*, Bidirectional BFS, Greedy Best-First
- **Advanced**: Bellman-Ford, Jump Point Search (JPS), D* Lite, Theta*
- **AI-Inspired**: Ant Colony Optimization (ACO), Genetic Algorithm
- **Hybrid AI**: Automatically selects optimal algorithm based on environment

### 🤖 Multi-Agent System

- **Ambulance** 🚑 - Prioritizes fastest route
- **Tourist** 📸 - Prefers scenic routes
- **Delivery Bot** 📦 - Energy-efficient navigation
- **Police** 🚔 - Avoids danger zones
- **Drone** 🚁 - 3D aerial navigation

### 🌍 Dynamic Smart City Environment

- Roads, buildings, traffic lights, flyovers, tunnels
- Dynamic weather: rain, fog, snow, storm
- Disaster simulation: fire, flood, accidents, construction, crowds
- Real-time congestion and traffic density

### 📊 AI Analytics Dashboard

- Algorithm performance comparison charts
- Radar charts for algorithm profiles
- Traffic prediction heatmaps
- AI engine decision explanations
- Real-time statistics

### 🎨 Futuristic UI/UX

- Glassmorphism design with dark theme
- Neon glow effects and smooth animations
- Interactive grid with hover effects
- Minimap overview
- Responsive layout

---

## 🛠️ Tech Stack

### Frontend

- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS (styling)
- Framer Motion (animations)
- Zustand (state management)
- Recharts (data visualization)
- Lucide React (icons)

### Backend

- Python 3.10+
- FastAPI (web framework)
- WebSockets (real-time communication)
- Pydantic (data validation)
- NetworkX / NumPy (algorithms)

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Python 3.10+
- npm or yarn

### Installation

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
pip install -r backend/requirements.txt
```

### Running the Application

```bash
# Terminal 1: Start the backend
cd backend
python main.py

# Terminal 2: Start the frontend
npm run dev
```

The frontend will be available at `http://localhost:5173`
The backend API will be available at `http://localhost:8000`

---

## 📁 Project Structure

```
adaptive_pathfinding/
├── frontend/
│   ├── src/
│   │   ├── algorithms/     # All pathfinding algorithms (TS)
│   │   ├── components/     # React UI components
│   │   ├── store/          # Zustand state management
│   │   ├── types/          # TypeScript interfaces
│   │   └── utils/          # Helper utilities
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
├── backend/
│   ├── algorithms/         # Python algorithm implementations
│   ├── api/                # FastAPI routes & WebSocket
│   ├── services/           # AI prediction & hybrid engine
│   ├── models/             # Pydantic schemas
│   └── main.py
└── README.md
```

---

## 🧪 Using the Application

1. **Generate a City**: Click "Small City" or "Large City" to create a random city grid
2. **Select Algorithm**: Choose from the algorithm dropdown in the left panel
3. **Run Pathfinding**: Click "Run" to visualize the algorithm
4. **Add Agents**: Select agent types to add intelligent navigators
5. **Simulate Disasters**: Use the Environment panel to add fires, floods, etc.
6. **Change Weather**: Toggle between clear, rain, fog, snow, storm
7. **View Analytics**: Check the right panel for performance metrics and AI decisions

---

## 🔮 Future Enhancements

- 3D city mode with Three.js
- Reinforcement learning agent training
- Real-time multiplayer collaboration
- Swarm intelligence demonstrations
- Carbon emission optimization
- Emergency evacuation simulations

---

## 📜 License

MIT License - Open source for educational and portfolio use.

---

Built with ❤️ for hackathons, college projects, and software engineering portfolios.
