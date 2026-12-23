// Table reports: a user tells the admins about a bad item or a bad user.
// Exactly one of itemId and reportedUserId is filled. A CHECK rule in MySQL guarantees it.
import { DataTypes } from 'sequelize'

export function defineModel(sequelize) {
  return sequelize.define(
    'Report',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      reporterId: { type: DataTypes.INTEGER, allowNull: false },
      itemId: DataTypes.INTEGER,
      reportedUserId: DataTypes.INTEGER,
      reasonType: { type: DataTypes.STRING(20), allowNull: false },
      description: { type: DataTypes.STRING(500), allowNull: false },
      status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'OPEN' },
      handledBy: DataTypes.INTEGER,
      adminNote: DataTypes.STRING(300),
      createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      closedAt: DataTypes.DATE,
    },
    { tableName: 'reports' },
  )
}

export function linkModel(db) {
  db.Report.belongsTo(db.User, { as: 'reporter', foreignKey: 'reporterId' })
  db.Report.belongsTo(db.User, { as: 'reportedUser', foreignKey: 'reportedUserId' })
  db.Report.belongsTo(db.User, { as: 'admin', foreignKey: 'handledBy' })
  db.Report.belongsTo(db.Item, { as: 'item', foreignKey: 'itemId' })
}
