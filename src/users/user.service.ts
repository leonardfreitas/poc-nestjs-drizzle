import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { DrizzleAsyncProvider } from 'src/drizzle/drizzle.provider';
import { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import * as schema from 'src/drizzle/schema';
import { eq } from 'drizzle-orm';
import { hash } from 'bcryptjs';

@Injectable()
export class UserService {
  constructor(
    @Inject(DrizzleAsyncProvider)
    private db: BetterSQLite3Database<typeof schema>,
  ) {}

  async create(dto: CreateUserDto) {
    const user = await this.db.query.users.findFirst({
      where: eq(schema.users.email, dto.email),
    });

    if (user) {
      throw new BadRequestException('User already exists');
    }

    const newUser = await this.db
      .insert(schema.users)
      .values({
        ...dto,
        password: await hash(dto.password, 10),
      })
      .returning();

    const { password, ...userData } = newUser[0];

    return userData;
  }

  async findByEmail(email: string) {
    const user = await this.db.query.users.findFirst({
      where: eq(schema.users.email, email),
    });

    return user;
  }

  async findById(id: number) {
    const user = await this.db.query.users.findFirst({
      where: eq(schema.users.id, id),
    });

    return user;
  }
}
