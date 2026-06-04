create table if not exists repositories (
  id bigint unsigned primary key auto_increment,
  github_id bigint unsigned not null unique,
  owner varchar(255) not null,
  name varchar(255) not null,
  full_name varchar(512) not null unique,
  html_url varchar(1024) not null,
  description text null,
  description_zh text null,
  primary_language varchar(128) null,
  topics json null,
  first_seen_at date not null,
  last_seen_at date not null,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp on update current_timestamp,
  index idx_repositories_owner_name (owner, name),
  index idx_repositories_last_seen (last_seen_at)
);

create table if not exists repo_snapshots (
  id bigint unsigned primary key auto_increment,
  repository_id bigint unsigned not null,
  snapshot_date date not null,
  stars int unsigned not null,
  forks int unsigned not null default 0,
  open_issues int unsigned not null default 0,
  rank_global int unsigned null,
  source_type varchar(64) not null,
  created_at timestamp not null default current_timestamp,
  unique key uniq_repo_snapshot_source (repository_id, snapshot_date, source_type),
  index idx_repo_snapshots_date (snapshot_date),
  constraint fk_repo_snapshots_repository foreign key (repository_id) references repositories(id) on delete cascade
);

create table if not exists repo_categories (
  id bigint unsigned primary key auto_increment,
  repository_id bigint unsigned not null,
  category varchar(64) not null,
  confidence decimal(4, 3) not null default 0.700,
  reason text null,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp on update current_timestamp,
  unique key uniq_repo_category (repository_id, category),
  index idx_repo_categories_category (category),
  constraint fk_repo_categories_repository foreign key (repository_id) references repositories(id) on delete cascade
);

create table if not exists repo_metrics (
  id bigint unsigned primary key auto_increment,
  repository_id bigint unsigned not null,
  metric_date date not null,
  stars_today int unsigned not null,
  stars_added_1d int not null default 0,
  stars_added_7d int not null default 0,
  stars_added_30d int not null default 0,
  rank_growth_1d int unsigned null,
  rank_growth_7d int unsigned null,
  rank_growth_30d int unsigned null,
  created_at timestamp not null default current_timestamp,
  unique key uniq_repo_metric (repository_id, metric_date),
  index idx_repo_metrics_date (metric_date),
  constraint fk_repo_metrics_repository foreign key (repository_id) references repositories(id) on delete cascade
);

create table if not exists category_metrics (
  id bigint unsigned primary key auto_increment,
  category varchar(64) not null,
  metric_date date not null,
  stars_added_1d_total int not null default 0,
  stars_added_7d_total int not null default 0,
  stars_added_30d_total int not null default 0,
  repository_count int unsigned not null default 0,
  new_entry_count int unsigned not null default 0,
  rank_today int unsigned not null,
  rank_change_1d int not null default 0,
  created_at timestamp not null default current_timestamp,
  unique key uniq_category_metric (category, metric_date),
  index idx_category_metrics_date (metric_date)
);

create table if not exists daily_reports (
  id bigint unsigned primary key auto_increment,
  report_date date not null unique,
  title varchar(255) not null,
  summary_json json not null,
  ai_column_json json not null,
  trend_insights_json json not null,
  top_growth_repo_ids json not null,
  top_star_repo_ids json not null,
  status enum('generated', 'published', 'failed') not null default 'generated',
  generated_at datetime not null,
  published_at datetime null,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp on update current_timestamp,
  index idx_daily_reports_status_date (status, report_date)
);

