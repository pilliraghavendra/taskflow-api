'use strict';

/**
 * Optional migration — only run if you used the original Sequelize migrations
 * and need to align with the manual SQL schema.
 * Skip this if you already created tables manually (see README).
 */
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const usersDesc = await queryInterface.describeTable('users').catch(() => null);
    if (usersDesc && usersDesc.password_hash && !usersDesc.password) {
      await queryInterface.renameColumn('users', 'password_hash', 'password');
    }

    const refreshDesc = await queryInterface.describeTable('refresh_tokens').catch(() => null);
    if (refreshDesc && refreshDesc.token_hash && !refreshDesc.token) {
      await queryInterface.renameColumn('refresh_tokens', 'token_hash', 'token');
      await queryInterface.changeColumn('refresh_tokens', 'token', {
        type: Sequelize.TEXT,
        allowNull: false,
      });
    }
  },

  async down() {
    // Intentionally left empty — manual schema is the source of truth
  },
};
