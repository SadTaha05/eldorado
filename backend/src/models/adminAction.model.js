// Table admin_actions: who decided what, when and why. Rows are only added, never changed.
import { DataTypes } from 'sequelize'

export function defineModel(sequelize) {
  return sequelize.define(
    'AdminAction',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      adminId: { type: DataTypes.INTEGER, allowNull: false },
      action: { type: DataTypes.STRING(30), allowNull: false },
      targetUserId: DataTypes.INTEGER,
      targetItemId: DataTypes.INTEGER,
      reason: { type: DataTypes.STRING(200), allowNull: false },
      createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { tableName: 'admin_actions' },
  )
}

export function linkModel(db) {
  db.AdminAction.belongsTo(db.User, { as: 'admin', foreignKey: 'adminId' })
  db.AdminAction.belongsTo(db.User, { as: 'targetUser', foreignKey: 'targetUserId' })
  db.AdminAction.belongsTo(db.Item, { as: 'targetItem', foreignKey: 'targetItemId' })
}
