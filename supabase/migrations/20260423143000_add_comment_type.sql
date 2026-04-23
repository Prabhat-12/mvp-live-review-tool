alter table public.comments
add column if not exists comment_type text;

alter table public.comments
drop constraint if exists comments_comment_type_check;

alter table public.comments
add constraint comments_comment_type_check
check (
  comment_type is null
  or comment_type in ('bug', 'suggestion', 'question', 'blocker')
);

create index if not exists comments_comment_type_idx
on public.comments (comment_type);
