import IO from '../dataIO.js';

const dataIO = new IO();

class ToDo {

  constructor(title, description = '', dueDate = null, priority = 3, collection = 'Default',
    notes = '', done = false, id = null) {
    this.title = title;
    this.description = description;
    this.dueDate = dueDate;
    this.priority = priority;
    this.collection = collection;
    this.notes = notes;
    this.done = done;
    id ? this.id = id : this.id = crypto.randomUUID();

    ToDo.all.push(this);
  }

  store() {
    dataIO.storeItem('to-do', this.id, this);
  }

  changeStatus() {
    this.done = !this.done;
    this.store();
  }

  static all = [];

  static loadAll() {
    ToDo.all = [];
    for (const item of dataIO.retrieveAll('to-do')) {
      let props = [];
      for (const prop in item) {
        props.push(item[prop]);
      }
      new ToDo(...props);
    }
  }

  destroy() {
    dataIO.deleteItem('to-do', this.id);
    let i = ToDo.all.indexOf(this);
    ToDo.all.splice(i, 1);
  }

  static allForColl(collName) {
    return ToDo.all.filter((td => td.collection === collName));
  }

  static clearAllForColl(collName) {
    const toDoArray = ToDo.allForColl(collName);
    const nToDos = toDoArray.length;
    if (nToDos === 0) {
      return true;
    } else {
      const doneArray = toDoArray.filter(td => td.done === true);
      const nDone = doneArray.length;
      if (nDone == nToDos) {
        doneArray.forEach((td) => td.destroy());
        return true;
      } else {
        let msg = `Collection '${collName}' has ${nToDos} `;
        if (nToDos === 1) {
          msg += 'to-do.  Delete it?'
        } else {
          msg += 'to-dos';
          if (nDone === 0) {
            msg += ', none of which have been done.'
          } else {
            msg += `, of which only ${nDone} `
            msg += nDone === 1 ? 'is done.' : 'are done.'
          }
          msg += '\nDelete them ALL?'
        }
        if (window.confirm(msg)) {
          toDoArray.forEach((td) => {
            td.destroy();
          });
          return true;
        } else {
          return false;
        }
      }
    }
  }
}

export default ToDo;