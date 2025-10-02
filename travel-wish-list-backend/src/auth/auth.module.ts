import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { DbService } from '../db.service';

@Module({
  imports: [
    JwtModule.register({
      secret: 'yourSecretKey', // store in env later
      signOptions: { expiresIn: '1h' },
    }),
  ],
  providers: [AuthService, DbService],
  controllers: [AuthController],
})
export class AuthModule {}
