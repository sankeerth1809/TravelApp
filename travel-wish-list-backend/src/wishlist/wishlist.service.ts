// src/wishlist/wishlist.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { DbService } from '../db.service';
import { randomUUID } from 'crypto';

@Injectable()
export class WishlistService {
  constructor(private db: DbService) {}

  getUserWishes(userId: string) {
    return this.db.getUserWishes(userId);
  }

  addWish(userId: string, wish: any) {
    const newWish = { id: randomUUID(), userId, ...wish };
    this.db.addWish(newWish);
    return newWish;
  }

  deleteWish(id: string) {
    this.db.deleteWish(id);
  }

  completeWish(id: string) {
    const wish = this.db.completeWish(id);
    if (!wish) throw new NotFoundException('Wish not found');
    return wish;
  }

  getCompleted(userId: string) {
    return this.db.getCompletedByUser(userId);
  }
}
