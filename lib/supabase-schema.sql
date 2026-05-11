-- Run this in Supabase SQL Editor

-- Profiles
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  avatar_color text not null default '#5865F2',
  status text not null default 'online',
  about_me text,
  created_at timestamptz default now()
);

-- Servers
create table if not exists servers (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  icon text not null default '🎮',
  owner_id uuid references profiles(id) on delete cascade not null,
  created_at timestamptz default now()
);

-- Server members
create table if not exists server_members (
  server_id uuid references servers(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  joined_at timestamptz default now(),
  primary key (server_id, user_id)
);

-- Channels
create table if not exists channels (
  id uuid default gen_random_uuid() primary key,
  server_id uuid references servers(id) on delete cascade not null,
  name text not null,
  type text not null default 'text',
  position integer default 0,
  created_at timestamptz default now()
);

-- Messages
create table if not exists messages (
  id uuid default gen_random_uuid() primary key,
  channel_id uuid references channels(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  content text not null,
  created_at timestamptz default now()
);

-- Friendships
create table if not exists friendships (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  friend_id uuid references profiles(id) on delete cascade not null,
  status text not null default 'pending',
  created_at timestamptz default now(),
  unique(user_id, friend_id)
);

-- Direct messages
create table if not exists direct_messages (
  id uuid default gen_random_uuid() primary key,
  sender_id uuid references profiles(id) on delete cascade not null,
  receiver_id uuid references profiles(id) on delete cascade not null,
  content text not null,
  created_at timestamptz default now()
);

-- Enable RLS
alter table profiles enable row level security;
alter table servers enable row level security;
alter table server_members enable row level security;
alter table channels enable row level security;
alter table messages enable row level security;
alter table friendships enable row level security;
alter table direct_messages enable row level security;

-- RLS Policies
create policy "Public profiles" on profiles for select using (true);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);

create policy "Anyone can view servers" on servers for select using (true);
create policy "Authenticated can create servers" on servers for insert with check (auth.uid() = owner_id);
create policy "Owner can update server" on servers for update using (auth.uid() = owner_id);
create policy "Owner can delete server" on servers for delete using (auth.uid() = owner_id);

create policy "Anyone can view members" on server_members for select using (true);
create policy "Authenticated can join" on server_members for insert with check (auth.uid() = user_id);
create policy "Members can leave" on server_members for delete using (auth.uid() = user_id);

create policy "Anyone can view channels" on channels for select using (true);
create policy "Server members can create channels" on channels for insert with check (
  exists (select 1 from server_members where server_id = channels.server_id and user_id = auth.uid())
);
create policy "Server owner can update channels" on channels for update using (
  exists (select 1 from servers where id = channels.server_id and owner_id = auth.uid())
);
create policy "Server owner can delete channels" on channels for delete using (
  exists (select 1 from servers where id = channels.server_id and owner_id = auth.uid())
);

create policy "Anyone can view messages" on messages for select using (true);
create policy "Authenticated can send messages" on messages for insert with check (auth.uid() = user_id);
create policy "Users can delete own messages" on messages for delete using (auth.uid() = user_id);

create policy "Users can view own friendships" on friendships for select using (auth.uid() = user_id or auth.uid() = friend_id);
create policy "Users can send friend requests" on friendships for insert with check (auth.uid() = user_id);
create policy "Users can update friendships" on friendships for update using (auth.uid() = friend_id or auth.uid() = user_id);
create policy "Users can delete friendships" on friendships for delete using (auth.uid() = user_id or auth.uid() = friend_id);

create policy "Users can view own DMs" on direct_messages for select using (auth.uid() = sender_id or auth.uid() = receiver_id);
create policy "Authenticated can send DMs" on direct_messages for insert with check (auth.uid() = sender_id);

-- Enable realtime
alter publication supabase_realtime add table messages;
alter publication supabase_realtime add table direct_messages;
alter publication supabase_realtime add table profiles;
alter publication supabase_realtime add table friendships;
