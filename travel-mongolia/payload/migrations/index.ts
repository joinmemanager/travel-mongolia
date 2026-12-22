import * as migration_20261113_115323_initial from './20261113_115323_initial';
import * as migration_20261120_042234_r2_storage from './20261120_042234_r2_storage';
import * as migration_20261120_100000_mn_collation from './20261120_100000_mn_collation';
import * as migration_20261124_024225_admin_2fa from './20261124_024225_admin_2fa';
import * as migration_20261124_024919_team from './20261124_024919_team';
import * as migration_20261130_055816_team_v2 from './20261130_055816_team_v2';
import * as migration_20261202_021736_ads from './20261202_021736_ads';
import * as migration_20261208_021107_ad_wide from './20261208_021107_ad_wide';
import * as migration_20261222_025618_read_listen_watch from './20261222_025618_read_listen_watch';

export const migrations = [
  {
    up: migration_20261113_115323_initial.up,
    down: migration_20261113_115323_initial.down,
    name: '20261113_115323_initial',
  },
  {
    up: migration_20261120_042234_r2_storage.up,
    down: migration_20261120_042234_r2_storage.down,
    name: '20261120_042234_r2_storage',
  },
  {
    up: migration_20261120_100000_mn_collation.up,
    down: migration_20261120_100000_mn_collation.down,
    name: '20261120_100000_mn_collation',
  },
  {
    up: migration_20261124_024225_admin_2fa.up,
    down: migration_20261124_024225_admin_2fa.down,
    name: '20261124_024225_admin_2fa',
  },
  {
    up: migration_20261124_024919_team.up,
    down: migration_20261124_024919_team.down,
    name: '20261124_024919_team',
  },
  {
    up: migration_20261130_055816_team_v2.up,
    down: migration_20261130_055816_team_v2.down,
    name: '20261130_055816_team_v2',
  },
  {
    up: migration_20261202_021736_ads.up,
    down: migration_20261202_021736_ads.down,
    name: '20261202_021736_ads',
  },
  {
    up: migration_20261208_021107_ad_wide.up,
    down: migration_20261208_021107_ad_wide.down,
    name: '20261208_021107_ad_wide',
  },
  {
    up: migration_20261222_025618_read_listen_watch.up,
    down: migration_20261222_025618_read_listen_watch.down,
    name: '20261222_025618_read_listen_watch'
  },
];
