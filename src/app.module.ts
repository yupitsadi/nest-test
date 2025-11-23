import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from './users/users.module';
import * as Joi from 'joi';

@Module({
  imports: [
    // Load environment variables with validation
    ConfigModule.forRoot({
      isGlobal: true, // Makes ConfigModule available everywhere
      envFilePath: '.env', // Path to your .env file
      validationSchema: Joi.object({
        NODE_ENV: Joi.string()
          .valid('development', 'production', 'test')
          .default('development'),
        PORT: Joi.number().default(3001),
        MONGODB_URI: Joi.string().required(), // Required - app won't start without it
      }),
      validationOptions: {
        allowUnknown: true, // Allow other env vars
        abortEarly: true, // Stop on first error
      },
    }),
    // MongoDB connection using ConfigService with production options
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const uri = configService.get<string>('MONGODB_URI');
        if (!uri) {
          throw new Error('MONGODB_URI is not defined in environment variables');
        }
        return {
          uri,
          // Production-ready connection options
          retryWrites: true,
          w: 'majority',
          // Connection pool settings
          maxPoolSize: 10, // Maximum connections in pool
          minPoolSize: 2, // Minimum connections in pool
          // Timeout settings
          serverSelectionTimeoutMS: 5000, // How long to try selecting a server
          socketTimeoutMS: 45000, // How long to wait for socket operations
          // Retry settings
          retryReads: true,
        };
      },
      inject: [ConfigService],
    }),
    UsersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
