import { Meteor } from 'meteor/meteor';
import { TasksCollection } from '../imports/api/tasks';

const CATEGORIES = ['Work', 'Personal', 'Urgent'];

Meteor.methods({
  async 'tasks.insert'(text, category) {
    if (typeof text !== 'string' || !text.trim()) {
      throw new Meteor.Error('invalid-task-text', 'Task text is required.');
    }

    if (!CATEGORIES.includes(category)) {
      throw new Meteor.Error('invalid-category', 'Category is required.');
    }

    return TasksCollection.insertAsync({
      text: text.trim(),
      category,
      order: Date.now(),
      createdAt: new Date()
    });
  },

  async 'tasks.remove'(taskId) {
    if (typeof taskId !== 'string') {
      throw new Meteor.Error('invalid-task-id', 'Task id is required.');
    }

    return TasksCollection.removeAsync(taskId);
  },

  async 'tasks.reorder'(taskIds) {
    if (!Array.isArray(taskIds) || taskIds.some(taskId => typeof taskId !== 'string')) {
      throw new Meteor.Error('invalid-task-order', 'Task order is required.');
    }

    await Promise.all(
      taskIds.map((taskId, index) =>
        TasksCollection.updateAsync(taskId, {
          $set: {
            order: index
          }
        })
      )
    );
  }
});

Meteor.startup(() => {
  // code to run on server at startup
});
