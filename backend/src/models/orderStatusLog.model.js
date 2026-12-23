// Table order_status_logs: every status that an order ever had. It is the timeline of the order page.
import { DataTypes } from 'sequelize'

export function defineModel(sequelize) {
  return sequelize.define(
    'OrderStatusLog',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      orderId: { type: DataTypes.INTEGER, allowNull: false },
      status: { type: DataTypes.STRING(20), allowNull: false },
      changedBy: DataTypes.INTEGER, // empty when the system made the change
      note: DataTypes.STRING(200),
      createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { tableName: 'order_status_logs' },
  )
}

export function linkModel(db) {
  db.OrderStatusLog.belongsTo(db.User, { as: 'user', foreignKey: 'changedBy' })
}
