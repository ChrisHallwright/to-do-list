import './styles.css';

import toDoDiv from './view/to-do.js';
import collectionDiv from './view/collection.js';
import ToDo from './model/to-do.js';
import Collection from './model/collection.js';

const toDoBtn = document.querySelector('#to-do');
toDoBtn.hidden = true;
const collectionsBtn = document.querySelector('#collections');

const copyBtn = document.querySelector('button#copy');
copyBtn.addEventListener('click', async (e) => {
  let txt;
  if (toDoBtn.hidden) { // to-dos are displayed
    const sel = document.querySelector('#collection-filter');
    txt = `${sel.value}\n${'-'.repeat(sel.value.length)}`;
    const tds = ToDo.allForColl(sel.value);
    for (const td of tds) {
      if (!td.done) {
        txt += `\n${td.title}`;
        if (td.description) {
          txt += '\n..desc: ' + td.description;
        }
        if (td.dueDate) {
          txt += '\n..due: ' + td.dueDate;
        }
        if (td.priority != 3) {
          txt += '\n..priority: ' + td.priority;
        }
        if (td.notes) {
          txt += '\n..notes: ' + td.notes;
        }
      }
    }
  } else {
    txt = 'Collections\n-----------';
    const colls = Collection.all;
    for (const coll of colls) {
      txt += '\n' + coll.name;
    }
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
