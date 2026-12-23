// Table meetup_points: public places on campus where trades happen.
import { DataTypes } from 'sequelize'

export function defineModel(sequelize) {
  return sequelize.define(
    'MeetupPoint',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING(80), allowNull: false },
      description: DataTypes.STRING(200),
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { tableName: 'meetup_points' },
  )
}
