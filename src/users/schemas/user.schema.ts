import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

export enum UserRole {
  Admin = 'Admin',
  Company = 'Company',
  Provider = 'Provider'
}

@Schema({
  timestamps: true, // Automatically adds createdAt and updatedAt
})
export class User {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({ required: true })
  name: string;

  @Prop({enum:UserRole, required: true})
  role: UserRole;

  @Prop({default: null})
  lastLogin : Date

  @Prop({ default: true })
  isActive: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);

