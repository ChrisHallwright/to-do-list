import './styles.css';

import toDoDiv from './view/to-do.js';
import collectionDiv from './view/collection.js';

const toDoBtn = document.querySelector('#to-do');
toDoBtn.hidden = true;
const collectionsBtn = document.querySelector('#collections');

const copyBtn = document.querySelector('button#copy');
copyBtn.addEventListener('click', async (e) => {
  let txt;
  if (toDoBtn.hidden) { // to-dos are displayed
    const sel = document.querySelector('#collection-filter');
    txt = `${sel.value}\n${'-'.repeat(sel.value.length)}\n`;
  } else {
    txt = 'Collections\n-----------\n';
  }
  await navigator.clipboard.writeText(txt);
});

const content = document.querySelector('#content');

content.appendChild(toDoDiv());

toDoBtn.addEventListener('click', (e) => {
  content.replaceChild(toDoDiv(), content.childNodes[0]);
  collectionsBtn.hidden = false;
  toDoBtn.hidden = true;
});

collectionsBtn.addEventListener('click', (e) => {
  content.replaceChild(collectionDiv(), content.childNodes[0]);
  toDoBtn.hidden = false;
  collectionsBtn.hidden = true;
});
