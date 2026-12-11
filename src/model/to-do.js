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
    if (nToDos > 0) {
      const stillToDoArray = toDoArray.filter(td => {
        return td.done === false;
      });
      const nStillToDo = stillToDoArray.length;
      let msg = `For collection "${collName}" you have ${nToDos} to-dos`;
      if (nStillToDo == 0) {
        msg += ' all of which are done.\nOk to delete them all?'
      } else {
        if (nStillToDo == nToDos) {
          msg += ' none of which have been done.'
        } else {
          msg += ` of which ${nStillToDo} are still to do.`
        }
        msg += '\nAre you SURE you wish to delete them all?'
      }
      if (window.confirm(msg)) {
        toDoArray.forEach((td) => {
          td.destroy();
        });
        return true;
      } else {
        return false;
      }
    } else {
      return true;
    }
  }
}

export default ToDo;