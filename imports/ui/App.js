import { Meteor } from 'meteor/meteor';
import { Template } from 'meteor/templating';
import Sortable from 'sortablejs';
import { TasksCollection } from '../api/tasks';
import './App.html';

Template.mainContainer.helpers({
  tasks() {
    return TasksCollection.find({}, { sort: { order: 1 } });
  }
});

Template.mainContainer.events({
  async 'submit .new-task'(event) {
    event.preventDefault();

    const text = event.target.text.value.trim();

    if (!text) return;

    const category = event.target.category.value;

    await Meteor.callAsync('tasks.insert', text, category);

    event.target.text.value = '';
  },

  async 'click .delete'() {
    await Meteor.callAsync('tasks.remove', this._id);
  }
});

Template.mainContainer.onRendered(function () {
  const list = this.find('ul');

  new Sortable(list, {
    animation: 150,

    async onEnd() {
      const taskIds = Array.from(list.querySelectorAll('li')).map(
        item => item.dataset.id
      );

      await Meteor.callAsync('tasks.reorder', taskIds);
    }
  });
});
