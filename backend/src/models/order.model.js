// Table orders: requests to buy, and the trades that follow from them.
// There is no seller here, because the item already knows its seller (3NF).
import { DataTypes } from 'sequelize'

export function defineModel(sequelize) {
  return sequelize.define(
    'Order',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      itemId: { type: DataTypes.INTEGER, allowNull: false },
      buyerId: { type: DataTypes.INTEGER, allowNull: false },
      meetupPointId: { type: DataTypes.INTEGER, allowNull: false },
      offerPrice: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        // MySQL returns a decimal as text. The API returns a number.
        get() {
          return Number(this.getDataValue('offerPrice'))
        },
      },
      meetAt: { type: DataTypes.DATE, allowNull: false },
      note: DataTypes.STRING(300),
      status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'PENDING' },
      createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    {
      tableName: 'orders',
      version: true, // optimistic locking: two changes at the same moment cannot both win
    },
  )
}

export function linkModel(db) {
  db.Order.belongsTo(db.Item, { as: 'item', foreignKey: 'itemId' })
  db.Order.belongsTo(db.User, { as: 'buyer', foreignKey: 'buyerId' })
  db.Order.belongsTo(db.MeetupPoint, { as: 'meetupPoint', foreignKey: 'meetupPointId' })
  db.Order.hasMany(db.OrderStatusLog, { as: 'logs', foreignKey: 'orderId' })
}
