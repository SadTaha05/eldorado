// Table notifications: short messages from the system to one user.
import { DataTypes } from 'sequelize'

export function defineModel(sequelize) {
  return sequelize.define(
    'Notification',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      userId: { type: DataTypes.INTEGER, allowNull: false },
      type: { type: DataTypes.STRING(20), allowNull: false }, // ACCOUNT, ORDER, REVIEW, REPORT, ITEM or PRICE
      content: { type: DataTypes.STRING(255), allowNull: false },
      linkPath: DataTypes.STRING(255),
      isRead: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { tableName: 'notifications' },
  )
}
