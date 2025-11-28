import { DataTypes, Model, Optional } from 'sequelize'
import { sequelize, User } from './User'

export type TaskStatus = 'todo' | 'in-progress' | 'done'

export interface ITaskAttributes {
  id: number
  title: string
  description?: string
  dueDate?: Date
  status: TaskStatus
  assigneeId?: number
  createdAt?: Date
  updatedAt?: Date
}

export interface ITaskCreationAttributes extends Optional<ITaskAttributes, 'id' | 'status'> {}

export class Task extends Model<ITaskAttributes, ITaskCreationAttributes> implements ITaskAttributes {
  public id!: number
  public title!: string
  public description?: string
  public dueDate?: Date
  public status!: TaskStatus
  public assigneeId?: number
  public readonly createdAt!: Date
  public readonly updatedAt!: Date
}

Task.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    dueDate: { type: DataTypes.DATE, allowNull: true },
    status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'todo' },
    assigneeId: { type: DataTypes.INTEGER, allowNull: true, references: { model: 'users', key: 'id' } }
  },
  { sequelize, tableName: 'tasks' }
)

User.hasMany(Task, { foreignKey: 'assigneeId', as: 'tasks' })
Task.belongsTo(User, { foreignKey: 'assigneeId', as: 'assignee' })
