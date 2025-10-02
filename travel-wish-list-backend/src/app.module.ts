import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { WishlistModule } from './wishlist/wishlist.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [WishlistModule, AuthModule],
  // controllers: [AppController, AuthController],
  // providers: [AppService, AuthService],
})
export class AppModule {}
