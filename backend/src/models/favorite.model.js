// Table favorites: which user saved which item. Both IDs together are the primary key,
// so the database itself makes a second row for the same pair impossible.
import { DataTypes } from 'sequelize'

export function defineModel(sequelize) {
  return sequelize.define(
    'Favorite',
    {
      userId: { type: DataTypes.INTEGER, primaryKey: true },
      itemId: { type: DataTypes.INTEGER, primaryKey: true },
      createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { tableName: 'favorites' },
  )
}

export function linkModel(db) {
  db.Favorite.belongsTo(db.Item, { as: 'item', foreignKey: 'itemId' })
}
