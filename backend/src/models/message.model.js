// Table messages: the texts of all conversations. readAt is empty until the other person reads the text.
import { DataTypes } from 'sequelize'


export function defineModel(sequelize) {
  return sequelize.define(
    'Message',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      conversationId: { type: DataTypes.INTEGER, allowNull: false },
      senderId: { type: DataTypes.INTEGER, allowNull: false },
      content: { type: DataTypes.STRING(1000), allowNull: false },
      readAt: DataTypes.DATE,
      createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { tableName: 'messages' },
  )
}


export function linkModel(db) {
  db.Message.belongsTo(db.Conversation, { as: 'conversation', foreignKey: 'conversationId' })
}
