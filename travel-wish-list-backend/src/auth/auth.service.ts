import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { DbService } from '../db.service';
import { randomUUID } from 'crypto';

@Injectable()
export class AuthService {
  constructor(private db: DbService, private jwtService: JwtService) {}

  // Validate user credentials
  async validateUser(email: string, password: string) {
    const user = this.db.getUsers().find(u => u.email === email);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const passwordValid = await bcrypt.compare(password, user.password);
    if (!passwordValid) throw new UnauthorizedException('Invalid credentials');

    return { id: user.id, name: user.name, email: user.email };
  }

  // Login user and return JWT
  async login(email: string, password: string) {
    const user = await this.validateUser(email, password);
    const payload = { sub: user.id, email: user.email };
    return {
      token: this.jwtService.sign(payload),
      user,
    };
  }

  // Register a new user
  async register(name: string, email: string, password: string) {
    const exists = this.db.getUsers().find(u => u.email === email);
    if (exists) throw new UnauthorizedException('User already exists');

    const hashed = await bcrypt.hash(password, 10);
    const newUser = { id: randomUUID(), name, email, password: hashed };
    await this.db.addUser(newUser); // using DbService method to save user

    return { id: newUser.id, name, email };
  }
}
