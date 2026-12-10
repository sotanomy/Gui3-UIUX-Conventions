import {createRoot} from 'react-dom/client';
import '@gui3/tokens/tokens.css';
import '@gui3/primitives/styles.css';
import '@gui3/containers/styles.css';
import '@gui3/tree/styles.css';
import './atlas.css';
import {Atlas} from './Atlas.js';

createRoot(document.getElementById('root')!).render(<Atlas/>);
