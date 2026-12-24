import { createRoot } from 'react-dom/client';
import '@fontsource-variable/vazirmatn';
import '@fontsource/cormorant-garamond/latin-600.css';
import './styles/tokens.css';
import './styles/site.css';
import './styles/public.css';
import './styles/panel.css';
import './styles/forms.css';
import './styles/look.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
