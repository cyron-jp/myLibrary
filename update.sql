-- Para sa existing na database: patakbuhin sa Supabase SQL Editor (New query), isang beses lang

alter table books add column if not exists description text not null default '';
alter table books add column if not exists cover text;

-- Storage para sa book covers (public para makita ng lahat, admin lang ang pwedeng mag-upload)
insert into storage.buckets (id, name, public) values ('covers', 'covers', true) on conflict (id) do nothing;
create policy "covers admin upload" on storage.objects for insert to authenticated with check (bucket_id = 'covers' and is_admin());
create policy "covers admin delete" on storage.objects for delete to authenticated using (bucket_id = 'covers' and is_admin());

-- Descriptions para sa sample books
update books set description = 'The landmark novel by Jose Rizal follows Crisostomo Ibarra as he returns home and confronts the abuses of colonial society.' where title = 'Noli Me Tangere';
update books set description = 'The darker sequel to Noli Me Tangere, a story of revenge and reform set years later under Spanish rule.' where title = 'El Filibusterismo';
update books set description = 'A practical guide to writing readable, maintainable software, with many examples of turning messy code into clean code.' where title = 'Clean Code';
update books set description = 'Down-to-earth advice on the habits and mindset of a working developer, from debugging to staying adaptable.' where title = 'The Pragmatic Programmer';
update books set description = 'A guide to building good habits and breaking bad ones through small, consistent changes that add up over time.' where title = 'Atomic Habits';
update books set description = 'A shepherd boy named Santiago travels toward Egypt in search of treasure and learns to follow his personal legend.' where title = 'The Alchemist';
update books set description = 'A sweeping history of humankind, from early humans to the modern world, and the ideas that shaped our societies.' where title = 'Sapiens';
update books set description = 'A classic Filipino epic poem of love, loyalty, and justice, told through Florante, Laura, and Aladin.' where title = 'Florante at Laura';
