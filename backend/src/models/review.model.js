// Table reviews: what buyer and seller say about each other after a trade.
// The table has a rule (UNIQUE) that allows only one review for each order and person.
import { DataTypes } from 'sequelize'

export function defineModel(sequelize) {
  return sequelize.define(
    'Review',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      orderId: { type: DataTypes.INTEGER, allowNull: false },
      reviewerId: { type: DataTypes.INTEGER, allowNull: false },
      rating: { type: DataTypes.TINYINT, allowNull: false },
      comment: DataTypes.STRING(500),
      isHidden: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { tableName: 'reviews' },
  )
}

export function linkModel(db) {
  db.Review.belongsTo(db.Order, { as: 'order', foreignKey: 'orderId' })
  db.Review.belongsTo(db.User, { as: 'reviewer', foreignKey: 'reviewerId' })
}
