my-ai-app/
├── client-app/                     # React frontend (Vite)
│   ├── public/
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── pages/              # Page-level components
│   │   ├── hooks/              # Custom React hooks
│   │   ├── services/           # API call functions
│   │   ├── context/            # React Context (global state)
│   │   ├── utils/              # Helper functions
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── server/                     # Node/Express backend
│   ├── routes/
│   │   ├── ai.routes.js        # All Ollama/LLM routes
│   │   └── health.routes.js
│   ├── controllers/
│   │   └── ai.controller.js    # Business logic for AI calls
│   ├── services/
│   │   └── ollama.service.js   # Ollama API integration
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── logger.js
│   ├── utils/
│   │   └── promptBuilder.js    # Prompt engineering helpers
│   ├── app.js
│   └── package.json
│
├── .env                        # Root env (shared config)
├── .gitignore
├── .eslintrc.json
├── .prettierrc
└── README.md