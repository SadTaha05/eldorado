// Table conversations: one conversation for each item and buyer.
// The seller is not saved here, because the item already knows its seller (3NF).
import { DataTypes } from 'sequelize'


export function defineModel(sequelize) {
  return sequelize.define(
    'Conversation',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      itemId: { type: DataTypes.INTEGER, allowNull: false },
      buyerId: { type: DataTypes.INTEGER, allowNull: false },
      createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { tableName: 'conversations' },
  )
}


export function linkModel(db) {
  db.Conversation.belongsTo(db.Item, { as: 'item', foreignKey: 'itemId' })
  db.Conversation.belongsTo(db.User, { as: 'buyer', foreignKey: 'buyerId' })
}
