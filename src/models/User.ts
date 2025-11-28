import { Sequelize, DataTypes, Model, Optional } from 'sequelize'
import * as bcrypt from 'bcrypt'

export interface IUserAttributes {
  id: number
  email: string
  password: string
  createdAt?: Date
  updatedAt?: Date
}

export interface IUserCreationAttributes extends Optional<IUserAttributes, 'id'> {}

export const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: process.env.NODE_ENV === 'test' ? ':memory:' : 'database.sqlite',
  logging: false
})

export class User extends Model<IUserAttributes, IUserCreationAttributes> implements IUserAttributes {
  public id!: number
  public email!: string
  public password!: string
  public readonly createdAt!: Date
  public readonly updatedAt!: Date
}

User.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    email: { type: DataTypes.STRING, allowNull: false, unique: true, validate: { isEmail: true } },
    password: { type: DataTypes.STRING, allowNull: false }
  },
  { sequelize, tableName: 'users' }
)

const SALT_ROUNDS = 10

export const hashPassword = async (plain: string) => {
  return bcrypt.hash(plain, SALT_ROUNDS)
}

export const comparePassword = async (plain: string, hash: string) => {
  return bcrypt.compare(plain, hash)
}

User.addHook('beforeCreate', async (user: User) => {
  user.password = await hashPassword(user.password)
})

User.addHook('beforeUpdate', async (user: User) => {
  if (user.changed('password')) {
    user.password = await hashPassword(user.password)
  }
})
