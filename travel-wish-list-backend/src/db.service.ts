// src/db.service.ts
import { Injectable } from '@nestjs/common';
const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');

@Injectable()
export class DbService {
  db: any;

  constructor() {
    const adapter = new FileSync('db.json');
    this.db = low(adapter);

    // initialize default structure
    this.db.defaults({ users: [], wishes: [], completed: [] }).write();
  }

  // Users
  getUsers() {
    return this.db.get('users').value();
  }

  addUser(user: any) {
    this.db.get('users').push(user).write();
  }

  findUserByEmail(email: string) {
    return this.db.get('users').find({ email }).value();
  }

  // Wishes
  getAllWishes() {
    return this.db.get('wishes').value();
  }

  getUserWishes(userId: string) {
    return this.db.get('wishes').filter({ userId }).value();
  }

  addWish(wish: any) {
    this.db.get('wishes').push(wish).write();
  }

  deleteWish(id: string) {
    this.db.get('wishes').remove({ id }).write();
  }

  completeWish(id: string) {
    const wish = this.db.get('wishes').find({ id }).value();
    if (!wish) return null;

    this.db.get('wishes').remove({ id }).write();
    this.db.get('completed').push(wish).write();
    return wish;
  }

  getCompletedByUser(userId: string) {
    return this.db.get('completed').filter({ userId }).value();
  }
}
