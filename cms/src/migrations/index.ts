import * as migration_20260918_143807_initial_schema from './20260918_143807_initial_schema';
import * as migration_20261224_130645_users_reset_password_requested_at from './20261224_130645_users_reset_password_requested_at';

export const migrations = [
  {
    up: migration_20260918_143807_initial_schema.up,
    down: migration_20260918_143807_initial_schema.down,
    name: '20260918_143807_initial_schema',
  },
  {
    up: migration_20261224_130645_users_reset_password_requested_at.up,
    down: migration_20261224_130645_users_reset_password_requested_at.down,
    name: '20261224_130645_users_reset_password_requested_at'
  },
];
