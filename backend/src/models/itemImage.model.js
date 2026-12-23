import { DataTypes } from 'sequelize'

export function defineModel(sequelize) {
  return sequelize.define(
    'ItemImage',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      itemId: { type: DataTypes.INTEGER, allowNull: false },
      filePath: { type: DataTypes.STRING(255), allowNull: false },
      sortOrder: { type: DataTypes.INTEGER, allowNull: false },
      url: {
        type: DataTypes.VIRTUAL,
        get() {
          return `/uploads/${this.filePath}`
        },
      },
    },
    { tableName: 'item_images' },
  )
}
