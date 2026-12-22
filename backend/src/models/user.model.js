// Table users: one row per account.
import { DataTypes } from 'sequelize'

export function defineModel(sequelize) {
  const User = sequelize.define(
    'User',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      email: { type: DataTypes.STRING(100), allowNull: false },
      password: { type: DataTypes.STRING(255), allowNull: false },
      name: { type: DataTypes.STRING(50), allowNull: false },
      role: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'user' },
      studentId: DataTypes.STRING(20),
      homeCountry: DataTypes.CHAR(2),
      status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'PENDING' },
      bio: DataTypes.STRING(300),
      avatarPath: DataTypes.STRING(255),
      emailVerified: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      tokenVersion: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { tableName: 'users' },
  )

  // For the owner and for admins. The password hash and token version stay in the server.
  User.prototype.toPrivateJson = function () {
    return {
      id: this.id,
      email: this.email,
      name: this.name,
      role: this.role,
      studentId: this.studentId,
      homeCountry: this.homeCountry,
      status: this.status,
      bio: this.bio,
      avatarUrl: this.avatarPath ? `/uploads/${this.avatarPath}` : null,
      createdAt: this.createdAt,
    }
  }

  return User
}
