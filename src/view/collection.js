import Collection from "../model/collection.js";
import ToDo from "../model/to-do.js";
import { setParameter, getParameter } from '../model/parameter.js';
import toDoDiv from './to-do.js';

Collection.loadAll();
if (Collection.all.length == 0) {
  const c1 = new Collection('Default');
  c1.store();
  setParameter('collection-in-use', 'Default');
}

function collectionDiv() {
  const div = document.createElement('div');
  div.classList.add('collection');

  // Button to add a new collection
  const addBtn = document.createElement('button');
  addBtn.classList.add('add');
  addBtn.title = 'Add new item';
  addBtn.addEventListener('click', (e) => {
    const newDiv = document.createElement('div');
    newDiv.id = 'new';
    newDiv.appendChild(collectionForm());
    disableContext(true);
    addBtn.insertAdjacentElement('afterend', newDiv);

    // Focus on first input when DOM loaded
    const firstInput = document.querySelector('input#name');
    setTimeout(() => {
      firstInput.focus();
    }, 0);
  })
  div.appendChild(addBtn);

  const l = listCollections();
  div.appendChild(l);

  return div;
}

function disableContext(boolSetting) {
  for (let b of document.querySelectorAll(
    'button:not(.form-buttons>button)')) {
    b.disabled = boolSetting;
  }
}

function listCollections() {
  const collectionsDiv = document.createElement('div');

  // Sort alphabetically
  const collArray = Collection.all;
  collArray.sort((a, b) => a.name.localeCompare(b.name));

  let c;
  for (c of collArray) {
    collectionsDiv.appendChild(c.display());
  }

  return collectionsDiv;
}

Collection.prototype.display = function () {
  let oneColl = document.createElement('div');
  oneColl.id = `ID${this.name.replaceAll(' ', '_')}`;

  let el;

  el = document.createElement('p');
  el.classList.add('coll-name');
  el.textContent = this.name;
  el.addEventListener('click', (e) => {
    setParameter('collection-in-use', this.name);
    const content = document.querySelector('#content');
    content.replaceChild(toDoDiv(), content.childNodes[0]);
    const toDoBtn = document.querySelector('#to-do');
    const collectionsBtn = document.querySelector('#collections');
    collectionsBtn.hidden = false;
    toDoBtn.hidden = true;
  });

  oneColl.appendChild(el);

  el = document.createElement('button');
  el.classList.add('detail-btn');
  el.textContent = '...';
  // Default collection has special meaning - prevent modification
  if (this.name === 'Default') {
    el.disabled = true;
  }
  el.textContent = '...';
  el.addEventListener('click', (e) => {
    let frm = collectionForm(this);
    disableContext(true);
    oneColl.appendChild(frm);
  })
  oneColl.appendChild(el);

  return oneColl;
};

function collectionForm(coll = null) {
  // (A null collection object indicates New form is required)

  let newColl = false;
  if (!coll) {
    newColl = true;
  }

  let frm = document.createElement('form');
  frm.classList.add('active');

  // Add form elements

  frm.appendChild(formField(coll, 'name', 'text'));

  const btnDiv = document.createElement('div');
  btnDiv.classList.add('form-buttons');

  // Save button
  let fe = document.createElement('button');
  fe.classList.add('save');
  fe.setAttribute('type', 'submit');
  fe.setAttribute('action', '#');
  fe.textContent = 'Save';
  fe.addEventListener('click', (e) => {
    if (!frm.reportValidity()) {
      return;
    }
    if (newColl) {
      const enteredName = document.querySelector(`div#new input[name="name"]`).value;
      coll = new Collection(enteredName);
      coll.store();
    } else {
      const newName = document.querySelector(
        `div#ID${coll.name.replaceAll(' ', '_')} input[name="name"]`).value;
      if (coll.name !== newName) {
        // Collections are identified by name so delete old one, add new collection, 
        // and migrate any to-dos from old to new
        const oldName = coll.name;
        coll.destroy();
        coll = new Collection(newName);
        coll.store();
        ToDo.loadAll();
        let toDosForColl = ToDo.all.filter(td => td.collection === oldName);
        toDosForColl.forEach(td => {
          td.collection = newName;
          td.store();
        });
      }
    }
    setParameter('collection-in-use', coll.name);

    frm.classList.remove('active');
    disableContext(false);
  });
  btnDiv.appendChild(fe);

  // Cancel button
  fe = document.createElement('button');
  fe.classList.add('cancel');
  fe.setAttribute('type', 'button');
  fe.setAttribute('action', '');
  fe.textContent = 'Cancel';
  fe.addEventListener('click', (e) => {
    frm.classList.remove('active');
    disableContext(false);
    const newDiv = document.querySelector('div#new');
    if (newDiv) {
      newDiv.remove();
    }
    e.preventDefault();
  });
  btnDiv.appendChild(fe);

  // Delete button
  if (!newColl) {
    fe = document.createElement('button');
    fe.classList.add('delete');
    fe.setAttribute('type', 'button');
    fe.setAttribute('action', '');
    fe.textContent = 'Delete';
    fe.addEventListener('click', (e) => {
      ToDo.loadAll();
      if (!ToDo.clearAllForColl(coll.name)) {
        return;
      }
      setParameter('collection-in-use', 'Default');
      const rslt = coll.destroy();

      frm.classList.remove('active');

      if (rslt != 'error') {
        frm.parentElement.remove();
      }
      e.preventDefault();
    });
    btnDiv.appendChild(fe);
  }

  frm.appendChild(btnDiv);

  return frm;
}

function formField(coll, fieldName, fieldType) {
  let div = document.createElement('div');
  div.classList.add('form-field');

  let lbl = document.createElement('label');
  lbl.setAttribute('for', fieldName);
  lbl.textContent = `${fieldName[0].toUpperCase()}${fieldName.slice(1)}: `;
  div.appendChild(lbl);

  let fe;
  switch (fieldType) {
    case 'textarea':
      fe = document.createElement('textarea');
      fe.setAttribute('name', fieldName);
      fe.id = fieldName;
      if (coll) {
        fe.setAttribute('value', coll[fieldName]);
      }
      break;
    default:  //input field
      fe = document.createElement('input');
      fe.setAttribute('type', fieldType);
      fe.setAttribute('name', fieldName);
      fe.id = fieldName;
      if (coll) {
        if (fieldType === 'checkbox') {
          fe.checked = coll[fieldName];
        } else {
          fe.setAttribute('value', coll[fieldName]);
        }
      }
  }

  // Set validation
  switch (fieldName) {
    case 'name':
      fe.required = true;
  }

  div.appendChild(fe);

  return div;
}

export default collectionDiv;