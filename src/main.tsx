import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import './styles/glass.css'   // ✅ add this line

createRoot(document.getElementById("root")!).render(
  <App />
);
