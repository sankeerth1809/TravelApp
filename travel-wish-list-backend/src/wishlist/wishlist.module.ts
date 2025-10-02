import { Module } from '@nestjs/common';
import { WishlistController } from './wishlist.controller';
import { WishlistService } from './wishlist.service';
import { DbService } from 'src/db.service';

@Module({
  controllers: [WishlistController],
  providers: [WishlistService, DbService]
})
export class WishlistModule {}
