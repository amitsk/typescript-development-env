import './style.css';
import { add } from './calculator';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('Missing #app element in index.html');
app.textContent = `2 + 3 = ${add(2, 3)}`;
