// Table items: everything that students offer for sale.
import { DataTypes } from 'sequelize'

export function defineModel(sequelize) {
  return sequelize.define(
    'Item',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      sellerId: { type: DataTypes.INTEGER, allowNull: false },
      categoryId: { type: DataTypes.INTEGER, allowNull: false },
      meetupPointId: { type: DataTypes.INTEGER, allowNull: false },
      title: { type: DataTypes.STRING(80), allowNull: false },
      description: { type: DataTypes.STRING(2000), allowNull: false },
      usageInfo: { type: DataTypes.STRING(300), allowNull: false },
      itemCondition: { type: DataTypes.STRING(20), allowNull: false },
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        // MySQL returns a decimal as text. The API returns a number.
        get() {
          return Number(this.getDataValue('price'))
        },
      },
      isNegotiable: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      availableUntil: DataTypes.DATEONLY,
      status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'ON_SALE' },
      viewCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    {
      tableName: 'items',
      version: true, // optimistic locking: two changes at the same moment cannot both win
    },
  )
}

export function linkModel(db) {
  db.Item.belongsTo(db.User, { as: 'seller', foreignKey: 'sellerId' })
  db.Item.belongsTo(db.Category, { as: 'category', foreignKey: 'categoryId' })
  db.Item.belongsTo(db.MeetupPoint, { as: 'meetupPoint', foreignKey: 'meetupPointId' })
  db.Item.hasMany(db.ItemImage, { as: 'images', foreignKey: 'itemId' })
}
